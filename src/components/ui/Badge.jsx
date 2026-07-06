const COLORS = {
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
}

export default function Badge({ color = 'slate', children, className = '' }) {
  return (
    <span className={`chip ring-1 ${COLORS[color] || COLORS.slate} ${className}`}>{children}</span>
  )
}

export function StatusBadge({ status }) {
  const map = {
    pending: { color: 'amber', label: 'Pending' },
    approved: { color: 'emerald', label: 'Approved' },
    denied: { color: 'rose', label: 'Denied' },
    revoked: { color: 'slate', label: 'Revoked' },
  }
  const s = map[status] || map.pending
  return (
    <Badge color={s.color}>
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
      {s.label}
    </Badge>
  )
}
