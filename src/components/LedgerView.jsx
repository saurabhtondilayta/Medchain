import { Check, Cube, Doc, Lock, Shield, Upload, User, X } from './Icons.jsx'
import { shortHash, verifyChain } from '../lib/blockchain.js'
import { timeAgo } from './ui/Bits.jsx'

const ACTION_META = {
  RECORD_UPLOAD: { icon: Upload, color: 'sky', label: 'Record uploaded' },
  ACCESS_REQUESTED: { icon: Lock, color: 'amber', label: 'Access requested' },
  ACCESS_APPROVED: { icon: Check, color: 'emerald', label: 'Access approved' },
  ACCESS_DENIED: { icon: X, color: 'rose', label: 'Access denied' },
  ACCESS_REVOKED: { icon: X, color: 'slate', label: 'Access revoked' },
  ACCOUNT_CREATED: { icon: User, color: 'violet', label: 'Account created' },
  RECORD_VIEWED: { icon: Doc, color: 'slate', label: 'Record viewed' },
}

export default function LedgerView({ blocks = [], fullChain = [] }) {
  // Integrity is verified against the *entire* chain, not just the filtered view.
  const integrity = verifyChain(fullChain.length ? fullChain : blocks)

  if (!blocks.length) {
    return (
      <div className="card flex flex-col items-center px-6 py-16 text-center">
        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ink-50 text-ink-400">
          <Cube size={26} />
        </span>
        <p className="mt-4 font-semibold text-ink-800">No ledger entries yet</p>
        <p className="mt-1 text-sm text-ink-500">Activity on your account will be recorded here immutably.</p>
      </div>
    )
  }

  const ordered = [...blocks].reverse() // newest first for display

  return (
    <div>
      <div
        className={`mb-5 flex items-center gap-3 rounded-2xl border p-4 ${
          integrity.valid ? 'border-brand-200 bg-brand-50' : 'border-rose-200 bg-rose-50'
        }`}
      >
        <span
          className={`grid h-11 w-11 place-items-center rounded-xl text-white ${
            integrity.valid ? 'bg-brand-600' : 'bg-rose-600'
          }`}
        >
          <Shield size={22} />
        </span>
        <div>
          <p className="font-bold text-ink-900">
            {integrity.valid ? 'Chain integrity verified' : 'Integrity check failed'}
          </p>
          <p className="text-sm text-ink-600">
            {integrity.valid
              ? `All ${fullChain.length || blocks.length} blocks are cryptographically linked and untampered.`
              : `Tampering detected at block #${integrity.brokenAt}.`}
          </p>
        </div>
      </div>

      <ol className="relative space-y-3 before:absolute before:left-[22px] before:top-2 before:h-[calc(100%-1rem)] before:w-px before:bg-ink-100">
        {ordered.map((b) => {
          const meta = ACTION_META[b.action] || { icon: Cube, color: 'slate', label: b.action }
          const Icon = meta.icon
          return (
            <li key={b.hash} className="relative flex gap-4">
              <span
                className={`relative z-10 grid h-11 w-11 flex-none place-items-center rounded-xl bg-${meta.color}-50 text-${meta.color}-600 ring-4 ring-ink-50`}
              >
                <Icon size={20} />
              </span>
              <div className="card flex-1 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-ink-900">{meta.label}</p>
                  <span className="text-xs text-ink-400">{timeAgo(b.timestamp)}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-600">{b.summary}</p>
                <div className="mt-3 grid gap-1.5 rounded-lg bg-ink-50 p-2.5 font-mono text-[11px] text-ink-500 sm:grid-cols-2">
                  <span>
                    <span className="text-ink-400">block</span> #{b.index} · {b.actor}
                  </span>
                  <span className="sm:text-right">
                    <span className="text-ink-400">hash</span> {shortHash(b.hash)}
                  </span>
                  <span className="sm:col-span-2 truncate">
                    <span className="text-ink-400">prev</span> {shortHash(b.prevHash)}
                  </span>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
