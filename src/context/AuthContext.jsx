import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { appendBlock, clearCache, hydrate as hydrateStore, load, mutate, select } from '../lib/store.js'
import { hospitalId, otp, patientId } from '../lib/ids.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

const SESSION_KEY = 'medchain.session'
const AuthContext = createContext(null)

// Map a Supabase `profiles` row (snake_case) to the app's user shape (camelCase).
function fromProfile(p) {
  if (!p) return null
  return {
    id: p.id,
    role: p.role,
    name: p.name,
    email: p.email,
    mobile: p.mobile || '',
    address: p.address || '',
    verified: p.verified ?? true,
    createdAt: p.created_at ? new Date(p.created_at).getTime() : Date.now(),
    dob: p.dob || '',
    gender: p.gender || '',
    bloodGroup: p.blood_group || '',
    hospitalType: p.hospital_type || '',
    license: p.license || '',
  }
}

export function AuthProvider({ children }) {
  // localStorage (fallback) session — used only when Supabase is unconfigured.
  const [userId, setUserId] = useState(() =>
    isSupabaseConfigured ? null : localStorage.getItem(SESSION_KEY),
  )
  const [user, setUser] = useState(() => {
    if (isSupabaseConfigured) return null
    const id = localStorage.getItem(SESSION_KEY)
    return id ? select.userById(load(), id) || null : null
  })
  // While Supabase resolves the initial session we must not bounce to /login.
  const [loading, setLoading] = useState(isSupabaseConfigured)

  // Holds the registration form between "send code" and "verify" in Supabase mode.
  const pendingRef = useRef(null)

  // ---- Supabase: resolve the existing session and subscribe to changes.
  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true

    async function hydrate(session) {
      if (!session?.user) {
        if (active) setUser(null)
        clearCache()
        return
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('auth_id', session.user.id)
        .maybeSingle()
      const u = fromProfile(profile)
      if (active) setUser(u)
      await hydrateStore(u)
    }

    supabase.auth.getSession().then(async ({ data }) => {
      await hydrate(data.session)
      if (active) setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      hydrate(session)
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // ---- localStorage fallback: keep user in sync when the session id changes.
  useEffect(() => {
    if (isSupabaseConfigured) return
    if (!userId) {
      setUser(null)
      return
    }
    setUser(select.userById(load(), userId) || null)
  }, [userId])

  const login = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) {
      const db = load()
      const found = select.userByEmail(db, email)
      if (!found) return { ok: false, error: 'No account found for that email.' }
      if (found.password !== password) return { ok: false, error: 'Incorrect password.' }
      localStorage.setItem(SESSION_KEY, found.id)
      setUserId(found.id)
      setUser(found)
      return { ok: true, user: found }
    }

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return { ok: false, error: error.message }
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('auth_id', data.user.id)
      .maybeSingle()
    if (!profile) {
      return { ok: false, error: 'Your account has no MedChain profile yet. Please register again.' }
    }
    const u = fromProfile(profile)
    setUser(u)
    await hydrateStore(u)
    return { ok: true, user: u }
  }, [])

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
      setUser(null)
      clearCache()
      return
    }
    localStorage.removeItem(SESSION_KEY)
    setUserId(null)
    setUser(null)
  }, [])

  // Create the MedChain `profiles` row for a freshly-authenticated user, sign
  // them in, and hydrate their data. Shared by both registration paths.
  const createProfile = async (authId, src) => {
    const id = src.role === 'hospital' ? hospitalId() : patientId()
    const row = {
      id,
      auth_id: authId,
      role: src.role,
      name: src.name,
      email: src.email,
      mobile: src.mobile || null,
      address: src.address || null,
      verified: true,
      dob: src.dob || null,
      gender: src.gender || null,
      blood_group: src.bloodGroup || null,
      hospital_type: src.hospitalType || null,
      license: src.license || null,
    }
    const { data: inserted, error } = await supabase
      .from('profiles')
      .insert(row)
      .select()
      .single()
    if (error) return { ok: false, error: error.message }
    const u = fromProfile(inserted)
    setUser(u)
    await hydrateStore(u)
    return { ok: true, user: u }
  }

  // Step 1 of registration. Supabase mode creates the auth user. If email
  // confirmation is off, signUp returns a session immediately → we create the
  // profile and skip OTP. Otherwise a 6-digit OTP is emailed. Fallback mode
  // "sends" a demo code the UI displays.
  const startRegistration = useCallback(async (form) => {
    if (!isSupabaseConfigured) {
      const db = load()
      if (select.userByEmail(db, form.email)) {
        return { ok: false, error: 'An account with this email already exists.' }
      }
      const code = otp()
      mutate((d) => {
        d.pendingOtp[form.email.toLowerCase()] = { ...form, code, createdAt: Date.now() }
      })
      return { ok: true, code, channels: { email: form.email, mobile: form.mobile } }
    }

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { role: form.role, name: form.name } },
    })
    if (error) return { ok: false, error: error.message }

    // Email confirmation disabled → session is live now, no OTP needed.
    if (data.session && data.user) {
      const res = await createProfile(data.user.id, form)
      return res.ok ? { ok: true, verified: true, user: res.user } : res
    }

    pendingRef.current = form
    return { ok: true } // code is emailed, not returned to the client
  }, [])

  // Step 2: verify the OTP, then create the profile row and sign in.
  const verifyAndCreate = useCallback(async (form, code) => {
    if (!isSupabaseConfigured) {
      const email = form.email
      const db = load()
      const pending = db.pendingOtp[email.toLowerCase()]
      if (!pending) return { ok: false, error: 'Registration session expired. Please start again.' }
      if (pending.code !== code.trim()) return { ok: false, error: 'Incorrect verification code.' }

      const id = pending.role === 'hospital' ? hospitalId() : patientId()
      const newUser = buildLocalUser(pending, id)
      mutate((d) => {
        d.users.push(newUser)
        delete d.pendingOtp[email.toLowerCase()]
        appendBlock(d, {
          action: 'ACCOUNT_CREATED',
          actor: newUser.name,
          summary: `${newUser.role === 'hospital' ? 'Hospital' : 'Patient'} account created and verified (${id})`,
          data: { userId: id, role: newUser.role, patientId: newUser.role === 'patient' ? id : undefined },
        })
      })
      localStorage.setItem(SESSION_KEY, id)
      setUserId(id)
      setUser(newUser)
      return { ok: true, user: newUser }
    }

    const src = form || pendingRef.current
    const { data, error } = await supabase.auth.verifyOtp({
      email: src.email,
      token: code.trim(),
      type: 'signup',
    })
    if (error) return { ok: false, error: error.message }

    const res = await createProfile(data.user.id, src)
    if (res.ok) pendingRef.current = null
    return res
  }, [])

  const refreshUser = useCallback(async () => {
    if (!isSupabaseConfigured) {
      if (!userId) return
      setUser(select.userById(load(), userId) || null)
      return
    }
    const { data } = await supabase.auth.getUser()
    if (!data?.user) return
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('auth_id', data.user.id)
      .maybeSingle()
    setUser(fromProfile(profile))
  }, [userId])

  const value = useMemo(
    () => ({ user, loading, login, logout, startRegistration, verifyAndCreate, refreshUser }),
    [user, loading, login, logout, startRegistration, verifyAndCreate, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// Build the localStorage-mode user record (mirrors the original seed shape).
function buildLocalUser(pending, id) {
  return {
    id,
    role: pending.role,
    name: pending.name,
    email: pending.email,
    mobile: pending.mobile,
    password: pending.password,
    verified: true,
    createdAt: Date.now(),
    ...(pending.role === 'patient'
      ? {
          dob: pending.dob || '',
          gender: pending.gender || '',
          bloodGroup: pending.bloodGroup || '',
          address: pending.address || '',
        }
      : {
          hospitalType: pending.hospitalType || '',
          license: pending.license || '',
          address: pending.address || '',
        }),
  }
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
