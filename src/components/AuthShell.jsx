import { Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { Cube, FaceId, Lock, Shield, Sparkle } from './Icons.jsx'

// Split-screen wrapper for the login / register pages.
export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-2">
      {/* Left: brand panel */}
      <aside className="relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />
        <Logo light />
        <div className="relative my-auto max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
            One secure home for your entire medical history.
          </h2>
          <p className="mt-4 text-ink-300">
            Verified identity, consent-based sharing, and an immutable audit trail — MedChain puts
            you in control.
          </p>
          <ul className="mt-8 space-y-4">
            {[
              { icon: Shield, t: 'Blockchain-anchored records' },
              { icon: Lock, t: 'Multi-factor consent before any access' },
              { icon: FaceId, t: 'Biometric approval in seconds' },
              { icon: Sparkle, t: 'AI assistant that explains your reports' },
            ].map((r) => {
              const Icon = r.icon
              return (
                <li key={r.t} className="flex items-center gap-3">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/10 text-brand-300">
                    <Icon size={20} />
                  </span>
                  <span className="text-sm font-medium text-ink-100">{r.t}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="relative flex items-center gap-2 text-xs text-ink-400">
          <Cube size={14} /> Demo build · data stays in your browser
        </div>
      </aside>

      {/* Right: form */}
      <main className="flex min-h-screen flex-col bg-ink-50">
        <div className="flex items-center justify-between p-5 lg:hidden">
          <Logo />
          <Link to="/" className="text-sm font-medium text-ink-500 hover:text-ink-800">
            ← Home
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center p-5 sm:p-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </main>
    </div>
  )
}
