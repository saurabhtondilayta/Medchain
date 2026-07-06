import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { useDB } from '../../lib/useDB.js'
import { appendBlock, load, mutate, newRequestId, select } from '../../lib/store.js'
import { PageHeader, SectionCard, EmptyState, timeAgo } from '../../components/ui/Bits.jsx'
import { StatusBadge } from '../../components/ui/Badge.jsx'
import { useToast } from '../../components/ui/Toast.jsx'
import { Check, Doc, Lock, Search, Send } from '../../components/Icons.jsx'
import RecordCard from '../../components/RecordCard.jsx'
import RecordDetailModal from '../../components/RecordDetailModal.jsx'
import Modal from '../../components/ui/Modal.jsx'

export default function HospitalRequest() {
  const { user } = useAuth()
  const db = useDB()
  const toast = useToast()

  const [patientId, setPatientId] = useState('')
  const [patient, setPatient] = useState(null)
  const [purpose, setPurpose] = useState('')
  const [error, setError] = useState('')
  const [viewing, setViewing] = useState(null) // patient whose records we're viewing
  const [activeRecord, setActiveRecord] = useState(null)

  const requests = select.requestsByHospital(db, user.id)

  const lookup = () => {
    setError('')
    setPatient(null)
    const found = select.patientById(load(), patientId.trim().toUpperCase())
    if (!found) {
      setError('No patient found with that ID.')
      return
    }
    setPatientId(found.id)
    setPatient(found)
  }

  const sendRequest = (e) => {
    e.preventDefault()
    if (!patient) {
      setError('Verify the patient ID first.')
      return
    }
    const existing = requests.find((r) => r.patientId === patient.id && r.status === 'pending')
    if (existing) {
      toast.info('A pending request already exists for this patient.')
      return
    }
    const id = newRequestId()
    mutate((d) => {
      d.accessRequests.push({
        id,
        patientId: patient.id,
        hospitalId: user.id,
        hospitalName: user.name,
        purpose: purpose || 'Clinical review of medical history',
        scope: 'all',
        status: 'pending',
        createdAt: Date.now(),
        decidedAt: null,
      })
      appendBlock(d, {
        action: 'ACCESS_REQUESTED',
        actor: user.name,
        summary: `Access requested to ${patient.name}'s records`,
        data: { patientId: patient.id, hospitalId: user.id, requestId: id },
      })
    })
    toast.success(`Request sent to ${patient.name}. Awaiting consent.`)
    setPatient(null)
    setPatientId('')
    setPurpose('')
  }

  const openRecords = (req) => {
    const p = select.patientById(load(), req.patientId)
    setViewing(p)
  }

  const viewingRecords = viewing ? select.recordsForPatient(load(), viewing.id) : []

  return (
    <div>
      <PageHeader title="Request Access" subtitle="Ask a patient for consent to view their complete medical history." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SectionCard title="New request">
            <form onSubmit={sendRequest} className="space-y-4">
              <div>
                <label className="label">Patient ID</label>
                <div className="flex gap-2">
                  <input
                    value={patientId}
                    onChange={(e) => {
                      setPatientId(e.target.value)
                      setPatient(null)
                    }}
                    placeholder="PT-XXXX-XXXX"
                    className="input font-mono uppercase"
                  />
                  <button type="button" onClick={lookup} className="btn-dark flex-none">
                    <Search size={16} />
                  </button>
                </div>
                {error && <p className="mt-1.5 text-sm font-medium text-rose-600">{error}</p>}
                {patient && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
                    <Check size={16} /> <span className="font-semibold">{patient.name}</span>
                  </div>
                )}
              </div>
              <label className="block">
                <span className="label">Reason for access</span>
                <textarea
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  rows={3}
                  className="input resize-none"
                  placeholder="e.g. Second opinion on recent lab results"
                />
              </label>
              <button type="submit" className="btn-primary w-full">
                <Send size={16} /> Send request
              </button>
              <p className="text-center text-xs text-ink-400">
                The patient must approve with multi-factor authentication before you can view records.
              </p>
            </form>
          </SectionCard>
        </div>

        <div className="lg:col-span-2">
          <SectionCard title="Your requests">
            {requests.length ? (
              <ul className="divide-y divide-ink-100">
                {requests.map((r) => (
                  <li key={r.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
                    <div className="flex-1">
                      <p className="font-semibold text-ink-900">{r.purpose}</p>
                      <p className="font-mono text-xs text-ink-400">
                        {r.patientId} · {timeAgo(r.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={r.status} />
                      {r.status === 'approved' ? (
                        <button onClick={() => openRecords(r)} className="btn-primary px-3 py-2 text-xs">
                          <Doc size={14} /> View records
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-ink-400">
                          <Lock size={13} /> Locked
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={Search} title="No requests yet" subtitle="Search for a patient ID to request access." />
            )}
          </SectionCard>
        </div>
      </div>

      {/* Granted records viewer */}
      <Modal
        open={!!viewing}
        onClose={() => setViewing(null)}
        maxWidth="max-w-3xl"
        title={viewing ? `${viewing.name}’s records` : ''}
        subtitle="Access granted by patient consent — viewing is recorded on the ledger."
      >
        {viewingRecords.length ? (
          <div className="grid max-h-[60vh] gap-4 overflow-y-auto pr-1 sm:grid-cols-2">
            {viewingRecords.map((r) => (
              <RecordCard key={r.id} record={r} onOpen={setActiveRecord} />
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-ink-500">This patient has no records yet.</p>
        )}
      </Modal>

      <RecordDetailModal record={activeRecord} open={!!activeRecord} onClose={() => setActiveRecord(null)} />
    </div>
  )
}
