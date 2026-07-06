import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { select } from '../../lib/store.js'
import { PageHeader, StatCard, SectionCard, timeAgo } from '../../components/ui/Bits.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import RecordCard from '../../components/RecordCard.jsx'
import RecordDetailModal from '../../components/RecordDetailModal.jsx'
import { Arrow, Bell, Doc, Shield, Sparkle, Upload } from '../../components/Icons.jsx'
import { useState } from 'react'

export default function PatientHome() {
  const { user } = useAuth()
  const db = useDB()
  const [active, setActive] = useState(null)

  const records = select.recordsForPatient(db, user.id)
  const requests = select.requestsForPatient(db, user.id)
  const pending = requests.filter((r) => r.status === 'pending')
  const ledger = select.ledgerForPatient(db, user.id)
  const recent = records.slice(0, 3)

  return (
    <div>
      <PageHeader
        title={`Hello, ${user.name.split(' ')[0]} 👋`}
        subtitle="Here’s a snapshot of your health records and account activity."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Doc} label="Total records" value={records.length} color="brand" />
        <StatCard icon={Bell} label="Pending requests" value={pending.length} color="amber" hint={pending.length ? 'Needs your consent' : 'All clear'} />
        <StatCard icon={Shield} label="Ledger blocks" value={ledger.length} color="sky" />
        <StatCard icon={Upload} label="Care providers" value={new Set(records.map((r) => r.hospitalId)).size} color="violet" />
      </div>

      {pending.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-amber-500 text-white">
            <Bell size={22} />
          </span>
          <div className="flex-1">
            <p className="font-bold text-ink-900">
              {pending.length} access request{pending.length > 1 ? 's' : ''} awaiting your consent
            </p>
            <p className="text-sm text-ink-600">
              {pending[0].hospitalName} wants to view your records. Approve only if you trust them.
            </p>
          </div>
          <Link to="/app/requests" className="btn-primary">
            Review <Arrow size={16} />
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Recent records"
          right={<Link to="/app/records" className="link text-sm">View all</Link>}
        >
          {recent.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {recent.map((r) => (
                <RecordCard key={r.id} record={r} onOpen={setActive} />
              ))}
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-ink-500">No records yet.</p>
          )}
        </SectionCard>

        <div className="space-y-6">
          <SectionCard title="Recent activity">
            <ul className="space-y-3">
              {ledger.slice(-4).reverse().map((b) => (
                <li key={b.hash} className="flex gap-3">
                  <span className="mt-1 h-2 w-2 flex-none rounded-full bg-brand-400" />
                  <div>
                    <p className="text-sm font-medium text-ink-800">{b.summary}</p>
                    <p className="text-xs text-ink-400">{timeAgo(b.timestamp)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <Link to="/app/ledger" className="link mt-4 inline-flex text-sm">
              Open audit ledger <Arrow size={14} />
            </Link>
          </SectionCard>

          <Link
            to="/app/assistant"
            className="block overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white transition hover:shadow-glow"
          >
            <Sparkle size={26} />
            <p className="mt-3 font-bold">Ask the AI assistant</p>
            <p className="mt-1 text-sm text-brand-50">Understand your reports in plain language.</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold">
              Open assistant <Arrow size={15} />
            </span>
          </Link>
        </div>
      </div>

      <RecordDetailModal record={active} open={!!active} onClose={() => setActive(null)} />
    </div>
  )
}
