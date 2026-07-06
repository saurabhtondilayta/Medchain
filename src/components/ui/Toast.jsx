import { createContext, useCallback, useContext, useRef, useState } from 'react'
import { Check, X } from '../Icons.jsx'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])

  const push = useCallback(
    (message, type = 'success') => {
      const id = ++idRef.current
      setToasts((t) => [...t, { id, message, type }])
      setTimeout(() => dismiss(id), 3800)
    },
    [dismiss],
  )

  const api = {
    success: (m) => push(m, 'success'),
    error: (m) => push(m, 'error'),
    info: (m) => push(m, 'info'),
  }

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-full max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-fade-up items-start gap-3 rounded-xl border bg-white p-3.5 shadow-soft"
            style={{ borderColor: t.type === 'error' ? '#fecaca' : '#bbf7d0' }}
          >
            <span
              className={`mt-0.5 grid h-6 w-6 flex-none place-items-center rounded-full text-white ${
                t.type === 'error' ? 'bg-rose-500' : t.type === 'info' ? 'bg-sky-500' : 'bg-brand-500'
              }`}
            >
              {t.type === 'error' ? <X size={14} /> : <Check size={14} />}
            </span>
            <p className="flex-1 text-sm font-medium text-ink-800">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="text-ink-400 hover:text-ink-700">
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
