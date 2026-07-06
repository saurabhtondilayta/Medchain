import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { resetAll, select } from '../../lib/store.js'
import { PageHeader, SectionCard } from '../../components/ui/Bits.jsx'
import { useToast } from '../../components/ui/Toast.jsx'
import { Check, Shield, User } from '../../components/Icons.jsx'
import { useNavigate } from 'react-router-dom'

export default function PatientProfile() {
  const { user, logout } = useAuth()
  const db = useDB()
  const toast = useToast()
  const navigate = useNavigate()

  const records = select.recordsForPatient(db, user.id)
  const approved = select.requestsForPatient(db, user.id).filter((r) => r.status === 'approved')

  const fields = [
    { label: 'Full name', value: user.name },
    { label: 'Patient ID', value: user.id, mono: true },
    { label: 'Email', value: user.email },
    { label: 'Mobile', value: user.mobile },
    { label: 'Date of birth', value: user.dob || '—' },
    { label: 'Gender', value: user.gender || '—' },
    { label: 'Blood group', value: user.bloodGroup || '—' },
    { label: 'Address', value: user.address || '—' },
  ]

  const copyId = () => {
    navigator.clipboard?.writeText(user.id)
    toast.success('Patient ID copied to clipboard.')
  }

  const reset = () => {
    if (!confirm('Reset all demo data? This clears every account and record stored in this browser.')) return
    resetAll()
    logout()
    navigate('/')
  }

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Your verified identity and account details." />

      <div className="mb-6 card flex flex-col items-center gap-4 p-6 sm:flex-row sm:items-center">
        <span className="grid h-20 w-20 flex-none place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
          <User size={40} />
        </span>
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 sm:justify-start">
            <h2 className="text-xl font-extrabold text-ink-900">{user.name}</h2>
            <span className="chip bg-brand-50 text-brand-700 ring-1 ring-brand-200">
              <Shield size={13} /> Verified
            </span>
          </div>
          <button onClick={copyId} className="mt-1 font-mono text-sm font-bold text-brand-700 hover:underline" title="Copy">
            {user.id}
          </button>
          <p className="mt-1 text-sm text-ink-500">
            {records.length} records · {approved.length} active access grant{approved.length === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <SectionCard title="Account details">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-ink-400">{f.label}</dt>
              <dd className={`mt-0.5 font-medium text-ink-900 ${f.mono ? 'font-mono text-brand-700' : ''}`}>{f.value}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>

      <div className="mt-6 rounded-2xl border border-brand-100 bg-brand-50/60 p-5">
        <div className="flex items-start gap-3">
          <Check size={20} className="mt-0.5 flex-none text-brand-600" />
          <div>
            <p className="font-semibold text-ink-900">Your data, your control</p>
            <p className="mt-0.5 text-sm text-ink-600">
              MedChain never shares your records without your explicit, multi-factor consent. You can
              revoke any access grant at any time from the Access Requests page.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-rose-100 bg-rose-50/50 p-5">
        <p className="font-semibold text-ink-900">Reset demo data</p>
        <p className="mt-0.5 text-sm text-ink-600">
          This is a local demo. Resetting clears all accounts and records stored in this browser and
          restores the original sample data.
        </p>
        <button onClick={reset} className="btn mt-4 bg-rose-600 text-white hover:bg-rose-700">
          Reset everything
        </button>
      </div>
    </div>
  )
}
