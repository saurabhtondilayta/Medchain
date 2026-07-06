// MedChain AI Health Assistant.
//
// When Supabase is configured, the assistant calls a real LLM (Groq) via the
// `ai-assistant` Edge Function. Without a backend — or if that call fails — it
// falls back to the offline, rule-based engine below, so the demo works
// anywhere. It always reminds the user that it complements, not replaces,
// professional medical advice.

import { isSupabaseConfigured, supabase } from './supabase.js'

// Call the Groq-backed Edge Function; returns its text, or null to fall back.
async function callAI(body) {
  if (!isSupabaseConfigured) return null
  try {
    const { data, error } = await supabase.functions.invoke('ai-assistant', { body })
    if (error || data?.error) {
      console.error('[MedChain] AI function error:', error?.message || data?.error)
      return null
    }
    return data?.text || null
  } catch (err) {
    console.error('[MedChain] AI request failed:', err.message)
    return null
  }
}

// Chat answer — real LLM when available, else the local intent router.
export async function chat(query) {
  const remote = await callAI({ mode: 'chat', question: query })
  if (remote) return { text: remote, disclaimer: DISCLAIMER }
  return answer(query)
}

// Record explanation — real LLM when available, else the local rule engine.
export async function explainRecordAI(record) {
  const remote = await callAI({ mode: 'explain', record })
  if (remote) return { summary: remote, bullets: [], flags: [], disclaimer: DISCLAIMER }
  return explainRecord(record)
}

const TYPE_EXPLAIN = {
  prescription:
    'This is a prescription — a doctor’s instruction for medicines to take, including the dose and how often.',
  lab_report:
    'This is a laboratory report. It shows the results of blood, urine or other tests measured against normal reference ranges.',
  scan: 'This is an imaging/scan report (e.g. X-ray, CT, MRI or ultrasound) describing what the radiologist observed.',
  discharge:
    'This is a discharge summary — a recap of your hospital stay, the treatment given, and instructions for recovery at home.',
  bill: 'This is a billing record listing the charges for services, tests, and medicines during your visit.',
  diagnosis:
    'This is a diagnosis record describing the condition the doctor has identified and the planned next steps.',
}

const DISCLAIMER =
  'This is general information to help you understand your records — it is not a diagnosis. Always confirm with your doctor before acting on it.'

export function explainRecord(record) {
  if (!record) return { summary: '', bullets: [], flags: [], disclaimer: DISCLAIMER }

  const bullets = []
  const flags = []
  const base = TYPE_EXPLAIN[record.type] || 'This is a medical record on your MedChain profile.'

  if (record.doctor) bullets.push(`Recorded by ${record.doctor} at ${record.hospitalName}.`)
  if (record.date) bullets.push(`Dated ${new Date(record.date).toLocaleDateString()}.`)
  if (record.notes) bullets.push(record.notes)

  // Interpret structured lab results, if any.
  if (Array.isArray(record.labResults) && record.labResults.length) {
    record.labResults.forEach((r) => {
      const status = interpretLab(r)
      const line = `${r.name}: ${r.value}${r.unit ? ' ' + r.unit : ''} (normal ${r.low}–${r.high})`
      if (status === 'high') {
        flags.push(`${line} — above the normal range.`)
      } else if (status === 'low') {
        flags.push(`${line} — below the normal range.`)
      } else {
        bullets.push(`${line} — within normal range. ✅`)
      }
    })
  }

  if (Array.isArray(record.medications) && record.medications.length) {
    record.medications.forEach((m) =>
      bullets.push(`Medicine: ${m.name} — ${m.dose}, ${m.frequency}.`),
    )
  }

  let summary = base
  if (flags.length) {
    summary += ` A few values need attention — see the highlighted items below, and discuss them with your doctor.`
  } else if (record.type === 'lab_report') {
    summary += ` Good news: the measured values look within their normal ranges.`
  }

  return { summary, bullets, flags, disclaimer: DISCLAIMER }
}

function interpretLab(r) {
  const v = Number(r.value)
  if (Number.isNaN(v)) return 'normal'
  if (typeof r.high === 'number' && v > r.high) return 'high'
  if (typeof r.low === 'number' && v < r.low) return 'low'
  return 'normal'
}

// Very small intent router for the chat assistant.
const KB = [
  {
    test: /\b(bp|blood pressure|hypertension)\b/i,
    reply:
      'Blood pressure is written as systolic/diastolic (e.g. 120/80 mmHg). Below 120/80 is ideal; 130/80 or higher is considered raised. Reducing salt, regular walking, and good sleep help. If yours is consistently high, see your doctor.',
  },
  {
    test: /\b(sugar|glucose|diabet|hba1c)\b/i,
    reply:
      'Fasting blood sugar of 70–99 mg/dL is normal; 100–125 is pre-diabetes; 126+ on two tests suggests diabetes. HbA1c reflects your 3-month average — under 5.7% is normal. Balanced meals and activity help keep it steady.',
  },
  {
    test: /\b(cholesterol|ldl|hdl|lipid)\b/i,
    reply:
      'LDL (“bad”) cholesterol is best kept low (under ~100 mg/dL), while HDL (“good”) is better higher (above ~40–60). Fibre-rich food, exercise, and less fried food improve your lipid profile.',
  },
  {
    test: /\b(medicine|medication|dose|reminder|pill|tablet)\b/i,
    reply:
      'I can help you keep track of medicines. Set a reminder for each medication’s time, take them with water unless told otherwise, and never stop a prescribed course early without asking your doctor — even if you feel better.',
  },
  {
    test: /\b(report|result|lab|test)\b/i,
    reply:
      'Open any record from your Records page and tap “Explain with AI”. I’ll translate the medical terms into plain language and flag anything outside the normal range so you know what to ask your doctor about.',
  },
  {
    test: /\b(appointment|follow.?up|visit)\b/i,
    reply:
      'For follow-ups, bring your MedChain records so the doctor sees your full history instantly. I can remind you ahead of the date — just tell me when your appointment is.',
  },
  {
    test: /\b(fever|temperature)\b/i,
    reply:
      'A normal body temperature is around 36.5–37.5°C (97.7–99.5°F). Rest and fluids help mild fever. Seek care if it stays above 39°C, lasts more than 3 days, or comes with breathing difficulty.',
  },
]

export function answer(query) {
  const q = (query || '').trim()
  if (!q) return { text: 'Ask me about a report, a medicine, or a health term and I’ll explain it simply.', disclaimer: DISCLAIMER }
  const hit = KB.find((k) => k.test.test(q))
  if (hit) return { text: hit.reply, disclaimer: DISCLAIMER }
  return {
    text: `I can help you understand your medical records, summarise lab results, and explain health terms in plain language. Try asking about “blood sugar”, “cholesterol”, “my BP report”, or open a record and tap “Explain with AI”.`,
    disclaimer: DISCLAIMER,
  }
}

export const STARTER_PROMPTS = [
  'What does my latest lab report mean?',
  'Explain blood pressure to me',
  'Help me remember my medicines',
  'What is a normal blood sugar level?',
]
