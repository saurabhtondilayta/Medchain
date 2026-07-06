import { useState } from 'react'
import Modal from './ui/Modal.jsx'
import Badge from './ui/Badge.jsx'
import { Check, Doc, Sparkle, Shield } from './Icons.jsx'
import { recordType, getRecordFileUrl } from '../lib/store.js'
import { explainRecordAI } from '../lib/ai.js'
import { shortHash } from '../lib/blockchain.js'

export default function RecordDetailModal({ record, open, onClose }) {
  const [ai, setAi] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [fileBusy, setFileBusy] = useState(false)

  if (!record) return null
  const t = recordType(record.type)

  const explain = async () => {
    setThinking(true)
    setAi(null)
    const result = await explainRecordAI(record)
    setAi(result)
    setThinking(false)
  }

  const openFile = async () => {
    setFileBusy(true)
    const url = await getRecordFileUrl(record.filePath)
    setFileBusy(false)
    if (url) window.open(url, '_blank', 'noopener')
  }

  const close = () => {
    setAi(null)
    setThinking(false)
    onClose?.()
  }

  return (
    <Modal open={open} onClose={close} maxWidth="max-w-2xl" title={record.title} subtitle={`${record.hospitalName} · ${new Date(record.date).toLocaleDateString()}`}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge color={t.color}>{t.label}</Badge>
          {record.doctor && <Badge color="slate">{record.doctor}</Badge>}
          <span className="ml-auto inline-flex items-center gap-1.5 font-mono text-xs text-brand-600">
            <Shield size={14} /> {shortHash(record.blockHash)}
          </span>
        </div>

        {record.notes && (
          <div className="rounded-xl bg-ink-50 p-4 text-sm leading-relaxed text-ink-700">
            {record.notes}
          </div>
        )}

        {/* Structured lab results */}
        {Array.isArray(record.labResults) && record.labResults.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-ink-100">
            <table className="w-full text-sm">
              <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Test</th>
                  <th className="px-4 py-2.5 font-semibold">Result</th>
                  <th className="px-4 py-2.5 font-semibold">Range</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {record.labResults.map((r) => {
                  const v = Number(r.value)
                  const flag = v > r.high ? 'high' : v < r.low ? 'low' : 'ok'
                  return (
                    <tr key={r.name}>
                      <td className="px-4 py-2.5 font-medium text-ink-800">{r.name}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`font-semibold ${flag === 'ok' ? 'text-ink-800' : flag === 'high' ? 'text-rose-600' : 'text-amber-600'}`}
                        >
                          {r.value} {r.unit}
                        </span>
                        {flag !== 'ok' && (
                          <span className="ml-2 text-xs font-bold uppercase text-rose-500">
                            {flag === 'high' ? '↑ high' : '↓ low'}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-ink-500">
                        {r.low}–{r.high} {r.unit}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Medications */}
        {Array.isArray(record.medications) && record.medications.length > 0 && (
          <div className="space-y-2">
            {record.medications.map((m) => (
              <div key={m.name} className="flex items-center gap-3 rounded-xl border border-ink-100 p-3">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-violet-50 text-violet-600">℞</span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{m.name}</p>
                  <p className="text-xs text-ink-500">
                    {m.dose} · {m.frequency}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Attached file (simulated) */}
        {record.fileName && (
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-ink-200 p-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-ink-50 text-ink-500">
              <Doc size={20} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-medium text-ink-800">{record.fileName}</p>
              <p className="text-xs text-ink-400">Stored securely off-chain · hash anchored on-chain</p>
            </div>
            {record.filePath ? (
              <button onClick={openFile} disabled={fileBusy} className="btn-primary px-3 py-2 text-xs">
                {fileBusy ? 'Opening…' : 'View file'}
              </button>
            ) : (
              <span className="text-xs font-semibold text-ink-400">No file</span>
            )}
          </div>
        )}

        {/* AI explanation */}
        <div className="rounded-2xl border border-brand-100 bg-brand-50/50 p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-700 text-white">
                <Sparkle size={16} />
              </span>
              <p className="text-sm font-bold text-ink-900">AI Health Assistant</p>
            </div>
            {!ai && (
              <button onClick={explain} disabled={thinking} className="btn-primary px-3 py-2 text-xs">
                <Sparkle size={14} /> {thinking ? 'Reading…' : 'Explain with AI'}
              </button>
            )}
          </div>

          {thinking && (
            <div className="mt-3 flex items-center gap-2 text-sm text-ink-500">
              <Dots /> Understanding your report…
            </div>
          )}

          {ai && (
            <div className="mt-3 space-y-3 text-sm">
              <p className="leading-relaxed text-ink-800">{ai.summary}</p>
              {ai.flags.length > 0 && (
                <ul className="space-y-1.5 rounded-xl bg-rose-50 p-3 text-rose-800">
                  {ai.flags.map((f, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-0.5 font-bold">!</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              )}
              {ai.bullets.length > 0 && (
                <ul className="space-y-1.5 text-ink-700">
                  {ai.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <Check size={16} className="mt-0.5 flex-none text-brand-500" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="rounded-lg bg-white/70 p-2.5 text-xs italic text-ink-500">{ai.disclaimer}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

function Dots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-500"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  )
}
