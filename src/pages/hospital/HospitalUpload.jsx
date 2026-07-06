import { useState } from 'react'
import { useAuth } from '../../context/AuthContext.jsx'
import { appendBlock, load, mutate, newRecordId, RECORD_TYPES, recordType, select, uploadRecordFile } from '../../lib/store.js'
import { PageHeader, SectionCard } from '../../components/ui/Bits.jsx'
import { useToast } from '../../components/ui/Toast.jsx'
import { Check, Upload, User } from '../../components/Icons.jsx'

export default function HospitalUpload() {
  const { user } = useAuth()
  const toast = useToast()

  const [form, setForm] = useState({
    patientId: '',
    type: 'lab_report',
    title: '',
    doctor: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
    fileName: '',
  })
  const [patient, setPatient] = useState(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(null)
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const lookup = () => {
    setError('')
    setPatient(null)
    const db = load()
    const found = select.patientById(db, form.patientId.trim().toUpperCase())
    if (!found) {
      setError('No patient found with that ID. Check the ID and try again.')
      return
    }
    setForm((f) => ({ ...f, patientId: found.id }))
    setPatient(found)
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!patient) {
      setError('Please verify the patient ID first.')
      return
    }
    const id = newRecordId()

    // Upload the actual document to storage first, if one was attached.
    let filePath = null
    let fileName = form.fileName
    if (file) {
      setUploading(true)
      try {
        filePath = await uploadRecordFile(file, patient.id, id)
        fileName = file.name
      } catch (err) {
        setUploading(false)
        setError(`File upload failed: ${err.message}`)
        return
      }
      setUploading(false)
    }

    mutate((d) => {
      const block = appendBlock(d, {
        action: 'RECORD_UPLOAD',
        actor: user.name,
        summary: `${recordType(form.type).label} “${form.title}” added to patient profile`,
        data: { patientId: patient.id, recordId: id, hospitalId: user.id },
      })
      d.records.push({
        id,
        patientId: patient.id,
        hospitalId: user.id,
        hospitalName: user.name,
        type: form.type,
        title: form.title,
        doctor: form.doctor,
        date: form.date,
        notes: form.notes,
        fileName: fileName || `${form.type}-${id}.pdf`,
        filePath,
        blockHash: block.hash,
        createdAt: Date.now(),
      })
    })
    toast.success(`Record uploaded to ${patient.name}.`)
    setDone({ patient, title: form.title })
    setFile(null)
    setForm((f) => ({ ...f, title: '', doctor: '', notes: '', fileName: '' }))
  }

  return (
    <div>
      <PageHeader title="Upload Record" subtitle="Add a document directly to a patient’s MedChain profile." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SectionCard title="Patient & document">
            <form onSubmit={submit} className="space-y-5">
              {/* Patient lookup */}
              <div>
                <label className="label">Patient ID</label>
                <div className="flex gap-2">
                  <input
                    value={form.patientId}
                    onChange={(e) => {
                      set('patientId')(e)
                      setPatient(null)
                    }}
                    placeholder="e.g. PT-9K4M-2QXR"
                    className="input font-mono uppercase"
                  />
                  <button type="button" onClick={lookup} className="btn-dark flex-none">
                    Verify
                  </button>
                </div>
                {error && <p className="mt-1.5 text-sm font-medium text-rose-600">{error}</p>}
                {patient && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
                    <Check size={16} /> Verified: <span className="font-semibold">{patient.name}</span>
                    <span className="text-brand-600">· {patient.gender} · {patient.bloodGroup}</span>
                  </div>
                )}
                <p className="mt-1.5 text-xs text-ink-400">Demo patient ID: try the one shown on the patient’s profile.</p>
              </div>

              <div>
                <label className="label">Record type</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {RECORD_TYPES.map((t) => (
                    <button
                      type="button"
                      key={t.value}
                      onClick={() => setForm((f) => ({ ...f, type: t.value }))}
                      className={`flex items-center gap-2 rounded-xl border-2 px-3 py-2.5 text-sm font-medium transition ${
                        form.type === t.value ? 'border-brand-500 bg-brand-50 text-brand-800' : 'border-ink-100 text-ink-600 hover:border-ink-200'
                      }`}
                    >
                      <span>{t.icon}</span> {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Title</span>
                  <input required value={form.title} onChange={set('title')} className="input" placeholder="e.g. Complete Blood Count" />
                </label>
                <label className="block">
                  <span className="label">Doctor</span>
                  <input value={form.doctor} onChange={set('doctor')} className="input" placeholder="Dr. Meera Iyer" />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="label">Date</span>
                  <input type="date" value={form.date} onChange={set('date')} className="input" />
                </label>
                <label className="block">
                  <span className="label">Attachment (optional)</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="input file:mr-3 file:rounded-md file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-brand-700"
                  />
                  {file && <p className="mt-1 text-xs text-brand-600">{file.name}</p>}
                </label>
              </div>

              <label className="block">
                <span className="label">Notes / findings</span>
                <textarea value={form.notes} onChange={set('notes')} rows={3} className="input resize-none" placeholder="Summary, observations or instructions…" />
              </label>

              <button type="submit" disabled={uploading} className="btn-primary w-full py-3 disabled:opacity-60">
                <Upload size={18} /> {uploading ? 'Uploading…' : 'Upload to patient profile'}
              </button>
            </form>
          </SectionCard>
        </div>

        <div className="space-y-4">
          {done && (
            <div className="card border-brand-200 bg-brand-50/60 p-5">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-600 text-white">
                <Check size={22} />
              </span>
              <p className="mt-3 font-bold text-ink-900">Uploaded & anchored</p>
              <p className="mt-1 text-sm text-ink-600">
                “{done.title}” was added to {done.patient.name}’s profile and recorded on the ledger.
              </p>
            </div>
          )}
          <div className="card p-5">
            <div className="flex items-center gap-2 text-ink-900">
              <User size={18} className="text-brand-600" />
              <p className="font-bold">How it works</p>
            </div>
            <ol className="mt-3 space-y-3 text-sm text-ink-600">
              <li className="flex gap-2"><Step n={1} /> Enter and verify the patient’s global ID.</li>
              <li className="flex gap-2"><Step n={2} /> Choose the record type and add details.</li>
              <li className="flex gap-2"><Step n={3} /> On upload, a hash is anchored on-chain for integrity.</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}

function Step({ n }) {
  return (
    <span className="grid h-5 w-5 flex-none place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
      {n}
    </span>
  )
}
