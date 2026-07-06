import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthShell from '../components/AuthShell.jsx'
import { Arrow, Hospital, User } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../components/ui/Toast.jsx'

const DEMO = {
  patient: { email: 'patient@medchain.app', password: 'patient123' },
  hospital: { email: 'hospital@medchain.app', password: 'hospital123' },
}

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const res = await login(email, password)
    if (!res.ok) {
      setError(res.error)
      setBusy(false)
      return
    }
    toast.success(`Welcome back, ${res.user.name.split(' ')[0]}!`)
    navigate(res.user.role === 'hospital' ? '/portal' : '/app')
  }

  const fillDemo = (role) => {
    setEmail(DEMO[role].email)
    setPassword(DEMO[role].password)
    setError('')
  }

  return (
    <AuthShell>
      <div className="animate-fade-up">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink-900">Welcome back</h1>
        <p className="mt-1.5 text-sm text-ink-500">Log in to access your MedChain account.</p>

        {/* Quick demo logins */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <button onClick={() => fillDemo('patient')} className="card flex items-center gap-2.5 p-3 text-left transition hover:border-brand-300 hover:shadow-glow">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-700">
              <User size={18} />
            </span>
            <div>
              <p className="text-xs font-bold text-ink-900">Demo patient</p>
              <p className="text-[11px] text-ink-400">Try as patient</p>
            </div>
          </button>
          <button onClick={() => fillDemo('hospital')} className="card flex items-center gap-2.5 p-3 text-left transition hover:border-brand-300 hover:shadow-glow">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-sky-50 text-sky-700">
              <Hospital size={18} />
            </span>
            <div>
              <p className="text-xs font-bold text-ink-900">Demo hospital</p>
              <p className="text-[11px] text-ink-400">Try as hospital</p>
            </div>
          </button>
        </div>

        <div className="my-6 flex items-center gap-3 text-xs text-ink-400">
          <span className="h-px flex-1 bg-ink-200" /> or log in with email <span className="h-px flex-1 bg-ink-200" />
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Email address</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input" />
          </div>
          {error && (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700">{error}</p>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3">
            Log in <Arrow size={18} />
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-500">
          New to MedChain?{' '}
          <Link to="/register" className="link">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  )
}
