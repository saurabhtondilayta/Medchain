// MedChain client-side data layer.
//
// Everything is persisted to localStorage so the app is a genuinely working,
// self-contained demo (no backend or API keys required). The same module shape
// would map cleanly onto a REST/Supabase backend later: swap the load/save
// internals and keep the selector/mutator API.

import { GENESIS_HASH, makeBlock } from './blockchain.js'
import { hospitalId, patientId, recordId, requestId, uid } from './ids.js'
import { isSupabaseConfigured, supabase } from './supabase.js'

const KEY = 'medchain.v1'
const listeners = new Set()
let cache = null // referentially-stable snapshot for useSyncExternalStore

// An empty world for Supabase mode before hydration (and after logout).
function emptyDB() {
  return { users: [], records: [], accessRequests: [], ledger: [], pendingOtp: {} }
}

export const RECORD_TYPES = [
  { value: 'prescription', label: 'Prescription', icon: '℞', color: 'violet' },
  { value: 'lab_report', label: 'Lab Report', icon: '🧪', color: 'sky' },
  { value: 'scan', label: 'Scan / Imaging', icon: '🩻', color: 'amber' },
  { value: 'discharge', label: 'Discharge Summary', icon: '📄', color: 'emerald' },
  { value: 'diagnosis', label: 'Diagnosis', icon: '🩺', color: 'rose' },
  { value: 'bill', label: 'Bill / Invoice', icon: '🧾', color: 'slate' },
]

export function recordType(value) {
  return RECORD_TYPES.find((t) => t.value === value) || { value, label: value, icon: '📁', color: 'slate' }
}

// ---------------------------------------------------------------------------
// Persistence
// ---------------------------------------------------------------------------

function emit() {
  listeners.forEach((fn) => fn())
}

export function subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function load() {
  if (cache) return cache
  // Supabase mode: start empty; `hydrate()` fills the cache from the DB on login.
  if (isSupabaseConfigured) {
    cache = emptyDB()
    return cache
  }
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      cache = JSON.parse(raw)
      return cache
    }
  } catch {
    /* corrupt store — reseed */
  }
  cache = seed()
  save(cache)
  return cache
}

export function save(db) {
  cache = db
  // Persist to localStorage only in demo mode; Supabase is the source of truth otherwise.
  if (!isSupabaseConfigured) localStorage.setItem(KEY, JSON.stringify(db))
}

// Apply a mutation, persist, and notify subscribers. Returns the mutator result.
// We persist a fresh top-level object so useSyncExternalStore detects the change.
export function mutate(fn) {
  const db = load()
  const result = fn(db)
  save({ ...db })
  emit()
  // In Supabase mode, write the new/changed rows through to the backend.
  if (isSupabaseConfigured) pushDeltas(cache)
  return result
}

export function resetAll() {
  cache = null
  if (!isSupabaseConfigured) localStorage.removeItem(KEY)
  emit()
}

// ---------------------------------------------------------------------------
// Supabase data layer.
//
// The whole app is built on a synchronous in-memory cache read through the
// `select.*` selectors. To back it with Supabase we keep that shape: hydrate
// the cache from the DB on login, and write new/changed rows through on every
// `mutate()`. Page components and selectors stay untouched.
// ---------------------------------------------------------------------------

// Track what the backend already has so we only push deltas (never re-insert).
let syncedRecordIds = new Set()
let syncedLedgerHashes = new Set()
let syncedRequests = new Map() // id -> last-synced status
let realtimeChannel = null

// ---- snake_case (DB) <-> camelCase (app) mapping -------------------------

function rowToUser(p) {
  return {
    id: p.id,
    role: p.role,
    name: p.name,
    email: p.email,
    mobile: p.mobile || '',
    address: p.address || '',
    verified: p.verified ?? true,
    createdAt: p.created_at ? new Date(p.created_at).getTime() : Date.now(),
    dob: p.dob || '',
    gender: p.gender || '',
    bloodGroup: p.blood_group || '',
    hospitalType: p.hospital_type || '',
    license: p.license || '',
  }
}

function rowToRecord(r) {
  return {
    id: r.id,
    patientId: r.patient_id,
    hospitalId: r.hospital_id,
    hospitalName: r.hospital_name || '',
    type: r.type,
    title: r.title,
    doctor: r.doctor || '',
    date: r.date || '',
    notes: r.notes || '',
    fileName: r.file_name || '',
    filePath: r.file_path || '',
    labResults: r.lab_results || undefined,
    medications: r.medications || undefined,
    blockHash: r.block_hash || '',
    createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
  }
}

function recordToRow(r) {
  return {
    id: r.id,
    patient_id: r.patientId,
    hospital_id: r.hospitalId,
    hospital_name: r.hospitalName,
    type: r.type,
    title: r.title,
    doctor: r.doctor || null,
    date: r.date || null,
    notes: r.notes || null,
    file_name: r.fileName || null,
    file_path: r.filePath || null,
    lab_results: r.labResults || null,
    medications: r.medications || null,
    block_hash: r.blockHash || null,
  }
}

function rowToRequest(r) {
  return {
    id: r.id,
    patientId: r.patient_id,
    hospitalId: r.hospital_id,
    hospitalName: r.hospital_name || '',
    purpose: r.purpose || '',
    scope: r.scope || 'all',
    status: r.status,
    createdAt: r.created_at ? new Date(r.created_at).getTime() : Date.now(),
    decidedAt: r.decided_at ? new Date(r.decided_at).getTime() : null,
  }
}

function requestToRow(r) {
  return {
    id: r.id,
    patient_id: r.patientId,
    hospital_id: r.hospitalId,
    hospital_name: r.hospitalName,
    purpose: r.purpose || null,
    scope: r.scope || 'all',
    status: r.status,
    decided_at: r.decidedAt ? new Date(r.decidedAt).toISOString() : null,
  }
}

// The full block is stored as JSON text (`payload`) so its hash re-verifies
// byte-for-byte after a reload — jsonb would reorder keys and break the chain.
function rowToBlock(row) {
  return JSON.parse(row.payload)
}

function blockToRow(b) {
  return {
    hash: b.hash,
    block_index: b.index,
    prev_hash: b.prevHash,
    action: b.action,
    actor: b.actor,
    summary: b.summary,
    data: b.data || null,
    patient_id: b.data?.patientId || null,
    nonce: b.nonce,
    payload: JSON.stringify(b),
  }
}

// ---- hydrate / clear ------------------------------------------------------

// Load everything the signed-in user is allowed to see (enforced by RLS) into
// the cache. Called after login and on every realtime change.
export async function hydrate(user) {
  if (!isSupabaseConfigured || !user) return
  const [profiles, records, requests, ledger] = await Promise.all([
    supabase.from('profiles').select('*'),
    supabase.from('records').select('*'),
    supabase.from('access_requests').select('*'),
    supabase.from('ledger').select('*').order('block_index', { ascending: true }),
  ])

  const db = emptyDB()
  db.users = (profiles.data || []).map(rowToUser)
  db.records = (records.data || []).map(rowToRecord)
  db.accessRequests = (requests.data || []).map(rowToRequest)
  db.ledger = (ledger.data || []).map(rowToBlock)

  // Everything just loaded is already in the backend — don't re-push it.
  syncedRecordIds = new Set(db.records.map((r) => r.id))
  syncedLedgerHashes = new Set(db.ledger.map((b) => b.hash))
  syncedRequests = new Map(db.accessRequests.map((r) => [r.id, r.status]))

  cache = db
  emit()
  subscribeRealtime(user)
}

export function clearCache() {
  cache = emptyDB()
  syncedRecordIds = new Set()
  syncedLedgerHashes = new Set()
  syncedRequests = new Map()
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel)
    realtimeChannel = null
  }
  emit()
}

// ---- write-through --------------------------------------------------------

// Push rows added/changed since the last sync. Fire-and-forget: the cache was
// already updated optimistically, so the UI stays snappy; errors are logged.
async function pushDeltas(db) {
  try {
    const newRecords = db.records.filter((r) => !syncedRecordIds.has(r.id))
    if (newRecords.length) {
      const { error } = await supabase.from('records').insert(newRecords.map(recordToRow))
      if (error) throw error
      newRecords.forEach((r) => syncedRecordIds.add(r.id))
    }

    const newBlocks = db.ledger.filter((b) => !syncedLedgerHashes.has(b.hash))
    if (newBlocks.length) {
      const { error } = await supabase.from('ledger').insert(newBlocks.map(blockToRow))
      if (error) throw error
      newBlocks.forEach((b) => syncedLedgerHashes.add(b.hash))
    }

    for (const r of db.accessRequests) {
      const prev = syncedRequests.get(r.id)
      if (prev === undefined) {
        const { error } = await supabase.from('access_requests').insert(requestToRow(r))
        if (error) throw error
        syncedRequests.set(r.id, r.status)
      } else if (prev !== r.status) {
        const { error } = await supabase
          .from('access_requests')
          .update({ status: r.status, decided_at: r.decidedAt ? new Date(r.decidedAt).toISOString() : null })
          .eq('id', r.id)
        if (error) throw error
        syncedRequests.set(r.id, r.status)
      }
    }
  } catch (err) {
    console.error('[MedChain] Supabase write failed:', err.message || err)
  }
}

// ---- realtime -------------------------------------------------------------

// Re-hydrate when any table this user can see changes (e.g. a hospital uploads
// a record, or a patient approves a request in another tab/device).
function subscribeRealtime(user) {
  if (realtimeChannel) return
  realtimeChannel = supabase
    .channel('medchain-db')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, () => hydrate(user))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'access_requests' }, () => hydrate(user))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'ledger' }, () => hydrate(user))
    .subscribe()
}

// Look up a patient profile by global id (hospitals verifying an id to upload
// to / request access from). Adds it to the cache so sync selectors resolve it.
export async function lookupPatient(id) {
  if (!isSupabaseConfigured) return select.patientById(load(), id)
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .eq('role', 'patient')
    .maybeSingle()
  if (!data) return null
  const patient = rowToUser(data)
  const db = load()
  if (!db.users.some((u) => u.id === patient.id)) {
    mutateUsers(db, patient)
  }
  return patient
}

// Add a fetched user to the cache without a backend write-through.
function mutateUsers(db, user) {
  cache = { ...db, users: [...db.users, user] }
  emit()
}

// ---- file storage ---------------------------------------------------------

// Upload a record's document to the private `records` bucket and return its
// storage path (stored on the record as `filePath`). No-op in demo mode.
export async function uploadRecordFile(file, patientId, recordId) {
  if (!isSupabaseConfigured || !file) return null
  const safeName = file.name.replace(/[^\w.\-]+/g, '_')
  const path = `${patientId}/${recordId}-${safeName}`
  const { error } = await supabase.storage.from('records').upload(path, file, {
    cacheControl: '3600',
    upsert: false,
  })
  if (error) throw error
  return path
}

// A short-lived signed URL to view/download a stored document (private bucket).
export async function getRecordFileUrl(filePath) {
  if (!isSupabaseConfigured || !filePath) return null
  const { data, error } = await supabase.storage
    .from('records')
    .createSignedUrl(filePath, 60)
  if (error) {
    console.error('[MedChain] signed URL failed:', error.message)
    return null
  }
  return data?.signedUrl || null
}

// ---------------------------------------------------------------------------
// Ledger helper — every meaningful action is appended as an immutable block.
// ---------------------------------------------------------------------------

export function appendBlock(db, { action, actor, summary, data }) {
  const prev = db.ledger[db.ledger.length - 1]
  const block = makeBlock({
    index: db.ledger.length,
    prevHash: prev ? prev.hash : GENESIS_HASH,
    action,
    actor,
    summary,
    data,
  })
  db.ledger.push(block)
  return block
}

// ---------------------------------------------------------------------------
// Selectors
// ---------------------------------------------------------------------------

export const select = {
  userByEmail: (db, email) =>
    db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase()),
  userById: (db, id) => db.users.find((u) => u.id === id),
  patientById: (db, id) => db.users.find((u) => u.id === id && u.role === 'patient'),
  recordsForPatient: (db, pid) =>
    db.records.filter((r) => r.patientId === pid).sort((a, b) => b.createdAt - a.createdAt),
  recordsByHospital: (db, hid) =>
    db.records.filter((r) => r.hospitalId === hid).sort((a, b) => b.createdAt - a.createdAt),
  requestsForPatient: (db, pid) =>
    db.accessRequests.filter((r) => r.patientId === pid).sort((a, b) => b.createdAt - a.createdAt),
  requestsByHospital: (db, hid) =>
    db.accessRequests.filter((r) => r.hospitalId === hid).sort((a, b) => b.createdAt - a.createdAt),
  ledgerForPatient: (db, pid) => db.ledger.filter((b) => b.data?.patientId === pid),
  // A hospital may view a patient's records only with an active approval.
  hasActiveAccess: (db, hid, pid) =>
    db.accessRequests.some(
      (r) => r.hospitalId === hid && r.patientId === pid && r.status === 'approved',
    ),
}

// ---------------------------------------------------------------------------
// Seed data — a believable starting world so the demo feels alive.
// ---------------------------------------------------------------------------

function seed() {
  const now = Date.now()
  const day = 86400000

  const patient = {
    id: patientId(),
    role: 'patient',
    name: 'Aarav Sharma',
    email: 'patient@medchain.app',
    mobile: '+91 98765 43210',
    password: 'patient123',
    dob: '1992-04-18',
    gender: 'Male',
    bloodGroup: 'O+',
    address: 'Pune, Maharashtra',
    verified: true,
    createdAt: now - 40 * day,
  }

  const hospital = {
    id: hospitalId(),
    role: 'hospital',
    name: 'Sunrise Multispecialty Hospital',
    email: 'hospital@medchain.app',
    mobile: '+91 91234 56780',
    password: 'hospital123',
    hospitalType: 'Multispecialty',
    license: 'MH-HOSP-2021-4471',
    address: 'Bandra, Mumbai',
    verified: true,
    createdAt: now - 120 * day,
  }

  const otherHospital = {
    id: hospitalId(),
    role: 'hospital',
    name: 'CityCare Diagnostics',
    email: 'citycare@medchain.app',
    mobile: '+91 99887 76655',
    password: 'hospital123',
    hospitalType: 'Diagnostics Lab',
    license: 'MH-LAB-2020-2210',
    address: 'Pune, Maharashtra',
    verified: true,
    createdAt: now - 90 * day,
  }

  const db = {
    users: [patient, hospital, otherHospital],
    records: [],
    accessRequests: [],
    ledger: [],
    pendingOtp: {}, // email -> { email, mobile, code } during registration
  }

  const records = [
    {
      id: recordId(),
      patientId: patient.id,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      type: 'lab_report',
      title: 'Complete Blood Count (CBC)',
      doctor: 'Dr. Meera Iyer',
      date: new Date(now - 9 * day).toISOString().slice(0, 10),
      fileName: 'cbc-report.pdf',
      notes: 'Routine annual health check-up panel.',
      labResults: [
        { name: 'Haemoglobin', value: 14.2, unit: 'g/dL', low: 13, high: 17 },
        { name: 'WBC Count', value: 11200, unit: '/µL', low: 4000, high: 11000 },
        { name: 'Platelets', value: 250000, unit: '/µL', low: 150000, high: 410000 },
        { name: 'Fasting Glucose', value: 132, unit: 'mg/dL', low: 70, high: 99 },
      ],
      createdAt: now - 9 * day,
    },
    {
      id: recordId(),
      patientId: patient.id,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      type: 'prescription',
      title: 'Hypertension Management',
      doctor: 'Dr. Rohan Kulkarni',
      date: new Date(now - 8 * day).toISOString().slice(0, 10),
      fileName: 'rx-hypertension.pdf',
      notes: 'Continue for 30 days, then review BP.',
      medications: [
        { name: 'Amlodipine', dose: '5 mg', frequency: 'once daily (morning)' },
        { name: 'Telmisartan', dose: '40 mg', frequency: 'once daily (night)' },
      ],
      createdAt: now - 8 * day,
    },
    {
      id: recordId(),
      patientId: patient.id,
      hospitalId: otherHospital.id,
      hospitalName: otherHospital.name,
      type: 'scan',
      title: 'Chest X-Ray (PA view)',
      doctor: 'Dr. Sana Qureshi',
      date: new Date(now - 25 * day).toISOString().slice(0, 10),
      fileName: 'chest-xray.jpg',
      notes: 'No active disease. Lung fields clear. Normal study.',
      createdAt: now - 25 * day,
    },
    {
      id: recordId(),
      patientId: patient.id,
      hospitalId: hospital.id,
      hospitalName: hospital.name,
      type: 'discharge',
      title: 'Discharge Summary — Appendectomy',
      doctor: 'Dr. Rohan Kulkarni',
      date: new Date(now - 35 * day).toISOString().slice(0, 10),
      fileName: 'discharge-summary.pdf',
      notes: 'Laparoscopic appendectomy. Recovered well. Suture removal after 7 days.',
      createdAt: now - 35 * day,
    },
  ]
  db.records = records

  // Seed the ledger with a genesis-anchored block per seeded record.
  records.forEach((r) => {
    const block = appendBlock(db, {
      action: 'RECORD_UPLOAD',
      actor: r.hospitalName,
      summary: `${recordType(r.type).label} “${r.title}” added to patient profile`,
      data: { patientId: r.patientId, recordId: r.id, hospitalId: r.hospitalId },
    })
    r.blockHash = block.hash
  })

  // A pending access request the demo patient can approve/deny on first run.
  const req = {
    id: requestId(),
    patientId: patient.id,
    hospitalId: otherHospital.id,
    hospitalName: otherHospital.name,
    purpose: 'Second opinion on chest X-ray and CBC results',
    scope: 'all',
    status: 'pending',
    createdAt: now - 2 * day,
    decidedAt: null,
  }
  db.accessRequests.push(req)
  appendBlock(db, {
    action: 'ACCESS_REQUESTED',
    actor: otherHospital.name,
    summary: `Access requested to ${patient.name}'s records`,
    data: { patientId: patient.id, hospitalId: otherHospital.id, requestId: req.id },
  })

  return db
}

// Convenience export for components that need to mint IDs.
export const newRecordId = recordId
export const newRequestId = requestId
export const newUid = uid
