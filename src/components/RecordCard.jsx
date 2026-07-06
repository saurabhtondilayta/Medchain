import Badge from './ui/Badge.jsx'
import { recordIconFor, Shield } from './Icons.jsx'
import { recordType } from '../lib/store.js'
import { shortHash } from '../lib/blockchain.js'

export default function RecordCard({ record, onOpen }) {
  const t = recordType(record.type)
  const Icon = recordIconFor(record.type)

  return (
    <button
      onClick={() => onOpen?.(record)}
      className="card group flex w-full flex-col gap-3 p-5 text-left transition hover:-translate-y-0.5 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <span className={`grid h-11 w-11 flex-none place-items-center rounded-xl bg-${t.color}-50 text-${t.color}-600`}>
          <Icon size={22} />
        </span>
        <Badge color={t.color}>{t.label}</Badge>
      </div>
      <div>
        <h3 className="font-bold leading-snug text-ink-900 group-hover:text-brand-700">{record.title}</h3>
        <p className="mt-1 text-sm text-ink-500">
          {record.doctor ? `${record.doctor} · ` : ''}
          {record.hospitalName}
        </p>
      </div>
      <div className="mt-auto flex items-center justify-between border-t border-ink-100 pt-3 text-xs text-ink-400">
        <span>{new Date(record.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
        {record.blockHash && (
          <span className="inline-flex items-center gap-1 font-mono text-brand-600" title={record.blockHash}>
            <Shield size={13} />
            {shortHash(record.blockHash)}
          </span>
        )}
      </div>
    </button>
  )
}
