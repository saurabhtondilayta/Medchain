import { useEffect, useRef, useState } from 'react'
import Modal from './ui/Modal.jsx'
import { Check, FaceId, Finger, Lock, Shield } from './Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// Two-factor consent: the patient must re-enter their password AND pass a
// (simulated) biometric scan before access is granted. This mirrors the
// "password + facial/fingerprint" requirement for consent-based sharing.
export default function MfaModal({ open, onClose, onVerified, title, description, biometric = 'face' }) {
  const { user } = useAuth()
  const [step, setStep] = useState('password') // password | biometric | done
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [scanning, setScanning] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    if (open) {
      setStep('password')
      setPassword('')
      setError('')
      setScanning(false)
    }
    return () => clearTimeout(timer.current)
  }, [open])

  const checkPassword = (e) => {
    e.preventDefault()
    if (password !== user?.password) {
      setError('Incorrect password. Please try again.')
      return
    }
    setError('')
    setStep('biometric')
  }

  const runBiometric = () => {
    setScanning(true)
    timer.current = setTimeout(() => {
      setScanning(false)
      setStep('done')
      timer.current = setTimeout(() => {
        onVerified?.()
        onClose?.()
      }, 900)
    }, 2000)
  }

  const Bio = biometric === 'finger' ? Finger : FaceId

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || 'Verify it’s you'}
      subtitle={description || 'Consent requires multi-factor authentication.'}
      maxWidth="max-w-md"
    >
      {/* Step indicator */}
      <div className="mb-5 flex items-center gap-2">
        <Dot active={step !== 'password'} current={step === 'password'} label="Password" icon={Lock} />
        <span className="h-px flex-1 bg-ink-100" />
        <Dot active={step === 'done'} current={step === 'biometric'} label="Biometric" icon={Bio} />
        <span className="h-px flex-1 bg-ink-100" />
        <Dot active={step === 'done'} current={step === 'done'} label="Granted" icon={Check} />
      </div>

      {step === 'password' && (
        <form onSubmit={checkPassword} className="space-y-4">
          <div>
            <label className="label">Account password</label>
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="input"
            />
            {error && <p className="mt-1.5 text-sm font-medium text-rose-600">{error}</p>}
            <p className="mt-1.5 text-xs text-ink-400">Demo hint: your password is your sign-in password.</p>
          </div>
          <button type="submit" className="btn-primary w-full">
            Continue
          </button>
        </form>
      )}

      {step === 'biometric' && (
        <div className="flex flex-col items-center py-2 text-center">
          <button
            onClick={runBiometric}
            disabled={scanning}
            className={`relative grid h-32 w-32 place-items-center rounded-full transition ${
              scanning ? 'bg-brand-50' : 'bg-ink-50 hover:bg-brand-50'
            }`}
          >
            {scanning && (
              <span className="absolute inset-0 animate-ping rounded-full bg-brand-200/60" />
            )}
            <span
              className={`relative grid h-24 w-24 place-items-center rounded-full text-brand-600 ring-2 ${
                scanning ? 'ring-brand-400' : 'ring-ink-200'
              }`}
            >
              <Bio size={44} />
            </span>
            {scanning && (
              <span className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
                <span className="absolute inset-x-0 h-0.5 animate-[scan_2s_linear_infinite] bg-brand-500 shadow-[0_0_10px_2px_rgba(25,179,124,0.6)]" />
              </span>
            )}
          </button>
          <p className="mt-4 text-sm font-medium text-ink-700">
            {scanning
              ? `Scanning your ${biometric === 'finger' ? 'fingerprint' : 'face'}…`
              : `Tap to scan your ${biometric === 'finger' ? 'fingerprint' : 'face'}`}
          </p>
          <p className="mt-1 text-xs text-ink-400">Simulated biometric — no camera or sensor is used.</p>
        </div>
      )}

      {step === 'done' && (
        <div className="flex flex-col items-center py-6 text-center">
          <span className="grid h-20 w-20 place-items-center rounded-full bg-brand-100 text-brand-600">
            <Shield size={40} />
          </span>
          <p className="mt-4 text-base font-bold text-ink-900">Identity verified</p>
          <p className="mt-1 text-sm text-ink-500">Recording your consent on the ledger…</p>
        </div>
      )}

      <style>{`@keyframes scan{0%{top:0}50%{top:100%}100%{top:0}}`}</style>
    </Modal>
  )
}

function Dot({ active, current, label, icon: Icon }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={`grid h-9 w-9 place-items-center rounded-full ring-1 transition ${
          active
            ? 'bg-brand-600 text-white ring-brand-600'
            : current
              ? 'bg-brand-50 text-brand-700 ring-brand-300'
              : 'bg-white text-ink-300 ring-ink-200'
        }`}
      >
        <Icon size={16} />
      </span>
      <span className={`text-[10px] font-semibold ${current || active ? 'text-ink-700' : 'text-ink-400'}`}>
        {label}
      </span>
    </div>
  )
}
