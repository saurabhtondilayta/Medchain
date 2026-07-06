import { useEffect, useRef, useState } from 'react'
import { Send, Sparkle } from './Icons.jsx'
import { chat, STARTER_PROMPTS } from '../lib/ai.js'

export default function AiChat({ patientName = 'there' }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Hi ${patientName.split(' ')[0]}! I’m your MedChain health assistant. I can explain reports, summarise lab results, and answer general health questions in plain language. How can I help?`,
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = async (text) => {
    const q = (text ?? input).trim()
    if (!q) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTyping(true)
    const res = await chat(q)
    setMessages((m) => [...m, { role: 'assistant', text: res.text, disclaimer: res.disclaimer }])
    setTyping(false)
  }

  return (
    <div className="card flex h-[calc(100vh-12rem)] min-h-[460px] flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-ink-100 bg-gradient-to-r from-brand-50 to-white px-5 py-4">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-700 text-white">
          <Sparkle size={20} />
        </span>
        <div>
          <p className="font-bold text-ink-900">MedChain Assistant</p>
          <p className="text-xs text-brand-600">● Online · understands your records</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-4 overflow-y-auto bg-ink-50/40 p-5">
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} disclaimer={m.disclaimer} />
        ))}
        {typing && (
          <div className="flex items-center gap-2 text-sm text-ink-400">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-100 text-brand-600">
              <Sparkle size={15} />
            </span>
            <span className="inline-flex gap-1 rounded-2xl bg-white px-4 py-3 shadow-soft">
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-300"
                  style={{ animationDelay: `${d * 0.15}s` }}
                />
              ))}
            </span>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Starter prompts */}
      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-2 border-t border-ink-100 px-5 pt-3">
          {STARTER_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="rounded-full border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send()
        }}
        className="flex items-center gap-2 border-t border-ink-100 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a report, medicine, or health term…"
          className="input"
        />
        <button type="submit" className="btn-primary flex-none px-3.5" disabled={!input.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  )
}

function Bubble({ role, text, disclaimer }) {
  const isUser = role === 'user'
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      {!isUser && (
        <span className="grid h-8 w-8 flex-none place-items-center rounded-full bg-brand-100 text-brand-600">
          <Sparkle size={15} />
        </span>
      )}
      <div className={`max-w-[80%] ${isUser ? 'text-right' : ''}`}>
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-soft ${
            isUser ? 'bg-brand-600 text-white' : 'bg-white text-ink-800'
          }`}
        >
          {text}
        </div>
        {disclaimer && <p className="mt-1.5 px-1 text-[11px] italic text-ink-400">{disclaimer}</p>}
      </div>
    </div>
  )
}
