import { useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { RECORD_TYPES, select } from '../../lib/store.js'
import { PageHeader, EmptyState } from '../../components/ui/Bits.jsx'
import RecordCard from '../../components/RecordCard.jsx'
import RecordDetailModal from '../../components/RecordDetailModal.jsx'
import { Doc, Search } from '../../components/Icons.jsx'

export default function PatientRecords() {
  const { user } = useAuth()
  const db = useDB()
  const [active, setActive] = useState(null)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  const records = select.recordsForPatient(db, user.id)

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const okType = filter === 'all' || r.type === filter
      const q = query.trim().toLowerCase()
      const okQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.hospitalName.toLowerCase().includes(q) ||
        (r.doctor || '').toLowerCase().includes(q)
      return okType && okQuery
    })
  }, [records, filter, query])

  return (
    <div>
      <PageHeader title="My Records" subtitle="Every document uploaded to your MedChain profile, in one place." />

      {/* Controls */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search records, hospitals, doctors…"
            className="input pl-10"
          />
        </div>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        <Chip label="All" active={filter === 'all'} onClick={() => setFilter('all')} />
        {RECORD_TYPES.map((t) => (
          <Chip key={t.value} label={`${t.icon} ${t.label}`} active={filter === t.value} onClick={() => setFilter(t.value)} />
        ))}
      </div>

      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <RecordCard key={r.id} record={r} onOpen={setActive} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Doc}
          title="No records found"
          subtitle={query || filter !== 'all' ? 'Try clearing your search or filters.' : 'Records uploaded by your hospitals will appear here.'}
        />
      )}

      <RecordDetailModal record={active} open={!!active} onClose={() => setActive(null)} />
    </div>
  )
}

function Chip({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
        active ? 'bg-brand-600 text-white shadow-soft' : 'bg-white text-ink-600 ring-1 ring-ink-200 hover:bg-ink-50'
      }`}
    >
      {label}
    </button>
  )
}
