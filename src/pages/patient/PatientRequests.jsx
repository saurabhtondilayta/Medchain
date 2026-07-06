import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { appendBlock, mutate, select } from '../../lib/store.js'
import { PageHeader, EmptyState, timeAgo } from '../../components/ui/Bits.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import MfaModal from '../../components/MfaModal.jsx'
import { useToast } from '../../components/ui/Toast.jsx'
import { Bell, Check, Hospital, Lock, X } from '../../components/Icons.jsx'

export default function PatientRequests() {
  const { user } = useAuth()
  const db = useDB()
  const toast = useToast()
  const [mfaFor, setMfaFor] = useState(null) // request pending approval

  const requests = select.requestsForPatient(db, user.id)
  const pending = requests.filter((r) => r.status === 'pending')
  const decided = requests.filter((r) => r.status !== 'pending')

  const deny = (req) => {
    mutate((d) => {
      const r = d.accessRequests.find((x) => x.id === req.id)
      if (!r) return
      r.status = 'denied'
      r.decidedAt = Date.now()
      appendBlock(d, {
        action: 'ACCESS_DENIED',
        actor: user.name,
        summary: `Access denied to ${req.hospitalName}`,
        data: { patientId: user.id, hospitalId: req.hospitalId, requestId: req.id },
      })
    })
    toast.info(`Denied access for ${req.hospitalName}.`)
  }

  const approve = (req) => {
    mutate((d) => {
      const r = d.accessRequests.find((x) => x.id === req.id)
      if (!r) return
      r.status = 'approved'
      r.decidedAt = Date.now()
      appendBlock(d, {
        action: 'ACCESS_APPROVED',
        actor: user.name,
        summary: `Access approved for ${req.hospitalName} (verified via MFA)`,
        data: { patientId: user.id, hospitalId: req.hospitalId, requestId: req.id },
      })
    })
    toast.success(`Access granted to ${req.hospitalName}.`)
  }

  const revoke = (req) => {
    mutate((d) => {
      const r = d.accessRequests.find((x) => x.id === req.id)
      if (!r) return
      r.status = 'revoked'
      r.decidedAt = Date.now()
      appendBlock(d, {
        action: 'ACCESS_REVOKED',
        actor: user.name,
        summary: `Access revoked from ${req.hospitalName}`,
        data: { patientId: user.id, hospitalId: req.hospitalId, requestId: req.id },
      })
    })
    toast.info(`Access revoked from ${req.hospitalName}.`)
  }

  return (
    <div>
      <PageHeader
        title="Access Requests"
        subtitle="Hospitals and doctors must get your consent before viewing your records."
      />

      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-ink-500">
        Awaiting your consent {pending.length > 0 && `(${pending.length})`}
      </h2>

      {pending.length ? (
        <div className="space-y-3">
          {pending.map((req) => (
            <div key={req.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <span className="grid h-12 w-12 flex-none place-items-center rounded-xl bg-sky-50 text-sky-700">
                <Hospital size={24} />
              </span>
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold text-ink-900">{req.hospitalName}</p>
                  <StatusBadge status={req.status} />
                </div>
                <p className="mt-0.5 text-sm text-ink-600">{req.purpose}</p>
                <p className="mt-1 text-xs text-ink-400">Requested {timeAgo(req.createdAt)} · scope: all records</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => deny(req)} className="btn-ghost text-rose-600 ring-rose-200 hover:bg-rose-50">
                  <X size={16} /> Deny
                </button>
                <button onClick={() => setMfaFor(req)} className="btn-primary">
                  <Lock size={16} /> Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState icon={Bell} title="No pending requests" subtitle="When a hospital requests access, it’ll appear here for your approval." />
      )}

      {decided.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-sm font-bold uppercase tracking-wide text-ink-500">History</h2>
          <div className="card divide-y divide-ink-100">
            {decided.map((req) => (
              <div key={req.id} className="flex items-center gap-4 p-4">
                <span
                  className={`grid h-9 w-9 flex-none place-items-center rounded-lg ${
                    req.status === 'approved' ? 'bg-brand-50 text-brand-600' : 'bg-ink-50 text-ink-500'
                  }`}
                >
                  {req.status === 'approved' ? <Check size={18} /> : <X size={18} />}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink-900">{req.hospitalName}</p>
                  <p className="text-xs text-ink-400">
                    {req.status === 'approved' ? 'Approved' : req.status === 'revoked' ? 'Revoked' : 'Denied'} {timeAgo(req.decidedAt)}
                  </p>
                </div>
                <StatusBadge status={req.status} />
                {req.status === 'approved' && (
                  <button onClick={() => revoke(req)} className="text-xs font-semibold text-rose-600 hover:underline">
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <MfaModal
        open={!!mfaFor}
        onClose={() => setMfaFor(null)}
        onVerified={() => mfaFor && approve(mfaFor)}
        title="Approve access request"
        description={mfaFor ? `Grant ${mfaFor.hospitalName} access to your records.` : ''}
      />
    </div>
  )
}
