import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell.jsx'
import { Arrow, Bell, Check, Hospital, Lock, User } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/ui/Toast.jsx'

export default function Register() {
  const { startRegistration, verifyAndCreate } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [step, setStep] = useState(0) // 0 role · 1 details · 2 otp
  const [role, setRole] = useState('patient')
  const [form, setForm] = useState({
    name: '', email: '', mobile: '', password: '',
    dob: '', gender: '', bloodGroup: '', address: '',
    hospitalType: '', license: '',
  })
  const [sentCode, setSentCode] = useState('')
  const [error, setError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submitDetails = async (e) => {
    e.preventDefault()
    setError('')
    const res = await startRegistration({ ...form, role })
    if (!res.ok) {
      setError(res.error)
      return
    }
    // Email confirmation off → account is already created, skip the OTP step.
    if (res.verified) {
      onVerified(res.user)
      return
    }
    setSentCode(res.code || '') // demo code in fallback mode; '' when emailed by Supabase
    setStep(2)
  }

  const onVerified = (user) => {
    toast.success('Account verified! Welcome to MedChain.')
    navigate(user.role === 'hospital' ? '/portal' : '/app')
  }

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <Stepper step={step} />

        {step === 0 && (
          <RoleStep
            role={role}
            setRole={setRole}
            onNext={() => setStep(1)}
          />
        )}

        {step === 1 && (
          <DetailsStep
            role={role}
            form={form}
            set={set}
            error={error}
            onBack={() => setStep(0)}
            onSubmit={submitDetails}
          />
        )}

        {step === 2 && (
          <OtpStep
            form={form}
            sentCode={sentCode}
            verify={verifyAndCreate}
            onVerified={onVerified}
            onBack={() => setStep(1)}
          />
        )}

        <p className="mt-6 text-center text-sm text-ink-500">
          Already have an account?{' '}
          <Link to="/login" className="link">
            Log in
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}

function Stepper({ step }) {
  const labels = ['Account type', 'Your details', 'Verify']
  return (
    <div className="mb-7 flex items-center gap-2">
      {labels.map((l, i) => (
        <div key={l} className="flex flex-1 items-center gap-2">
          <span
            className={`grid h-7 w-7 flex-none place-items-center rounded-full text-xs font-bold transition ${
              i < step ? 'bg-brand-600 text-white' : i === step ? 'bg-brand-100 text-brand-700 ring-2 ring-brand-400' : 'bg-ink-100 text-ink-400'
            }`}
          >
            {i < step ? <Check size={14} /> : i + 1}
          </span>
          <span className={`hidden text-xs font-semibold sm:inline ${i <= step ? 'text-ink-800' : 'text-ink-400'}`}>{l}</span>
          {i < labels.length - 1 && <span className="h-px flex-1 bg-ink-200" />}
        </div>
      ))}
    </div>
  )
}

/* ----------------------------------------------------------- Step 0: role */
function RoleStep({ role, setRole, onNext }) {
  const options = [
    { value: 'patient', icon: User, title: 'I’m a Patient', text: 'Store and control my own medical records.' },
    { value: 'hospital', icon: Hospital, title: 'I’m a Hospital / Clinic', text: 'Upload records and request patient access.' },
  ]
  return (
    <div>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">Create your account</h1>
      <p className="mt-1.5 text-sm text-ink-500">First, tell us who you are.</p>
      <div className="mt-6 space-y-3">
        {options.map((o) => {
          const Icon = o.icon
          const active = role === o.value
          return (
            <button
              key={o.value}
              onClick={() => setRole(o.value)}
              className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
                active ? 'border-brand-500 bg-brand-50 shadow-glow' : 'border-ink-100 bg-white hover:border-ink-200'
              }`}
            >
              <span className={`grid h-12 w-12 flex-none place-items-center rounded-xl ${active ? 'bg-brand-600 text-white' : 'bg-ink-50 text-ink-500'}`}>
                <Icon size={24} />
              </span>
              <div className="flex-1">
                <p className="font-bold text-ink-900">{o.title}</p>
                <p className="text-sm text-ink-500">{o.text}</p>
              </div>
              <span className={`grid h-6 w-6 place-items-center rounded-full border-2 ${active ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-200'}`}>
                {active && <Check size={14} />}
              </span>
            </button>
          )
        })}
      </div>
      <button onClick={onNext} className="btn-primary mt-6 w-full py-3">
        Continue <Arrow size={18} />
      </button>
    </div>
  )
}

/* -------------------------------------------------------- Step 1: details */
function DetailsStep({ role, form, set, error, onBack, onSubmit }) {
  return (
    <form onSubmit={onSubmit}>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">
        {role === 'hospital' ? 'Hospital details' : 'Your details'}
      </h1>
      <p className="mt-1.5 text-sm text-ink-500">We’ll verify your contact details next.</p>

      <div className="mt-6 space-y-4">
        <Field label={role === 'hospital' ? 'Hospital / Clinic name' : 'Full name'}>
          <input required value={form.name} onChange={set('name')} className="input" placeholder={role === 'hospital' ? 'Sunrise Hospital' : 'Aarav Sharma'} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email address">
            <input required type="email" value={form.email} onChange={set('email')} className="input" placeholder="you@example.com" />
          </Field>
          <Field label="Mobile number">
            <input required value={form.mobile} onChange={set('mobile')} className="input" placeholder="+91 98765 43210" />
          </Field>
        </div>

        {role === 'patient' ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Date of birth">
              <input type="date" value={form.dob} onChange={set('dob')} className="input" />
            </Field>
            <Field label="Gender">
              <select value={form.gender} onChange={set('gender')} className="input">
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Blood group">
              <select value={form.bloodGroup} onChange={set('bloodGroup')} className="input">
                <option value="">Select</option>
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </Field>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Facility type">
              <select value={form.hospitalType} onChange={set('hospitalType')} className="input">
                <option value="">Select</option>
                <option>Multispecialty</option>
                <option>Clinic</option>
                <option>Diagnostics Lab</option>
                <option>Pharmacy</option>
              </select>
            </Field>
            <Field label="License / Reg. no.">
              <input value={form.license} onChange={set('license')} className="input" placeholder="MH-HOSP-2021-4471" />
            </Field>
          </div>
        )}

        <Field label={role === 'hospital' ? 'Address' : 'City / Address'}>
          <input value={form.address} onChange={set('address')} className="input" placeholder="Pune, Maharashtra" />
        </Field>

        <Field label="Password">
          <input required type="password" minLength={6} value={form.password} onChange={set('password')} className="input" placeholder="At least 6 characters" />
        </Field>

        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p>}
      </div>

      <div className="mt-6 flex gap-3">
        <button type="button" onClick={onBack} className="btn-ghost flex-none">
          Back
        </button>
        <button type="submit" className="btn-primary flex-1 py-3">
          Send verification code <Arrow size={18} />
        </button>
      </div>
    </form>
  )
}

/* ------------------------------------------------------------ Step 2: OTP */
function OtpStep({ form, sentCode, verify, onVerified, onBack }) {
  const [digits, setDigits] = useState(Array(6).fill(''))
  const [error, setError] = useState('')
  const refs = useRef([])

  const onChange = (i, v) => {
    const val = v.replace(/\D/g, '').slice(-1)
    setDigits((d) => {
      const next = [...d]
      next[i] = val
      return next
    })
    if (val && i < 5) refs.current[i + 1]?.focus()
  }

  const onKeyDown = (i, e) => {
    if (e.key === 'Backspace' && !digits[i] && i > 0) refs.current[i - 1]?.focus()
  }

  const onPaste = (e) => {
    const text = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6)
    if (text.length) {
      e.preventDefault()
      setDigits(text.padEnd(6, '').split('').slice(0, 6).map((c) => c || ''))
      refs.current[Math.min(text.length, 5)]?.focus()
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    const code = digits.join('')
    if (code.length < 6) {
      setError('Please enter the full 6-digit code.')
      return
    }
    setError('')
    const res = await verify(form, code)
    if (!res.ok) {
      setError(res.error)
      return
    }
    onVerified(res.user)
  }

  return (
    <form onSubmit={submit}>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">Verify it’s really you</h1>
      <p className="mt-1.5 text-sm text-ink-500">
        We sent a 6-digit code to your email{' '}
        <span className="font-semibold text-ink-700">{form.email}</span>.
      </p>

      {/* Demo mode shows the code inline; with Supabase it's emailed to the user. */}
      <div className="mt-5 flex items-center gap-3 rounded-xl border border-brand-200 bg-brand-50 p-3.5">
        <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-brand-600 text-white">
          <Bell size={18} />
        </span>
        {sentCode ? (
          <p className="text-sm text-ink-700">
            Demo mode — your verification code is{' '}
            <span className="select-all font-mono text-lg font-extrabold tracking-widest text-brand-700">{sentCode}</span>
          </p>
        ) : (
          <p className="text-sm text-ink-700">
            Check your inbox for the 6-digit code. It can take a minute to arrive — remember to look in spam too.
          </p>
        )}
      </div>

      <div className="mt-6 flex justify-between gap-2" onPaste={onPaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            value={d}
            onChange={(e) => onChange(i, e.target.value)}
            onKeyDown={(e) => onKeyDown(i, e)}
            inputMode="numeric"
            maxLength={1}
            className="h-14 w-12 rounded-xl border border-ink-200 text-center text-2xl font-bold text-ink-900 transition focus:border-brand-400 focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
        ))}
      </div>

      {error && <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p>}

      <div className="mt-6 flex gap-3">
        <button type="button" onClick={onBack} className="btn-ghost flex-none">
          Back
        </button>
        <button type="submit" className="btn-primary flex-1 py-3">
          <Lock size={17} /> Verify & create account
        </button>
      </div>
    </form>
  )
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}
