import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { select } from '../../lib/store.js'
import { PageHeader, StatCard, SectionCard, timeAgo } from '../../components/ui/Bits.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { Arrow, Check, Doc, Search, Upload, User } from '../../components/Icons.jsx'

export default function HospitalHome() {
  const { user } = useAuth()
  const db = useDB()

  const records = select.recordsByHospital(db, user.id)
  const requests = select.requestsByHospital(db, user.id)
  const patients = new Set(records.map((r) => r.patientId))
  const approved = requests.filter((r) => r.status === 'approved')

  return (
    <div>
      <PageHeader
        title={user.name}
        subtitle="Upload records to patients and request consent-based access to their history."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Doc} label="Records uploaded" value={records.length} color="brand" />
        <StatCard icon={User} label="Patients served" value={patients.size} color="sky" />
        <StatCard icon={Check} label="Active access grants" value={approved.length} color="violet" />
        <StatCard icon={Search} label="Total requests" value={requests.length} color="amber" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link to="/portal/upload" className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-600 text-white">
            <Upload size={24} />
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink-900">Upload a record</p>
            <p className="text-sm text-ink-500">Add a report, prescription or scan to a patient.</p>
          </div>
          <Arrow className="text-ink-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
        </Link>
        <Link to="/portal/request" className="group card flex items-center gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-glow">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-sky-600 text-white">
            <Search size={24} />
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink-900">Request access</p>
            <p className="text-sm text-ink-500">Ask a patient for consent to view records.</p>
          </div>
          <Arrow className="text-ink-300 transition group-hover:translate-x-1 group-hover:text-brand-600" />
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SectionCard title="Recent uploads" right={<Link to="/portal/records" className="link text-sm">View all</Link>}>
          {records.length ? (
            <ul className="divide-y divide-ink-100">
              {records.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-ink-50 text-ink-500">
                    <Doc size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{r.title}</p>
                    <p className="font-mono text-xs text-ink-400">{r.patientId}</p>
                  </div>
                  <span className="text-xs text-ink-400">{timeAgo(r.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-ink-500">No uploads yet.</p>
          )}
        </SectionCard>

        <SectionCard title="Access requests" right={<Link to="/portal/request" className="link text-sm">Manage</Link>}>
          {requests.length ? (
            <ul className="divide-y divide-ink-100">
              {requests.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink-900">{r.purpose}</p>
                    <p className="font-mono text-xs text-ink-400">{r.patientId}</p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-6 text-center text-sm text-ink-500">No requests yet.</p>
          )}
        </SectionCard>
      </div>
    </div>
  )
}
