import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot } from 'lucide-react'

const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK
const SESSION_ID = crypto.randomUUID()

/* ─── price formatter ─── */
const fmtPrice = (precio, op) => {
  const n = new Intl.NumberFormat('es-ES').format(precio)
  return op === 'Alquiler' ? `${n} €/mes` : `${n} €`
}

/* ─── n8n API call ─── */
async function sendToWebhook(message) {
  const res = await fetch(WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, session_id: SESSION_ID }),
  })

  if (!res.ok) throw new Error(`HTTP ${res.status}`)

  const data = await res.json()
  return {
    text: data.response || data.output || 'No he podido procesar tu mensaje. Inténtalo de nuevo.',
    propiedades: data.propiedades || [],
  }
}

/* ─── typing dots ─── */
function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-text2/50 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.6s' }}
        />
      ))}
    </div>
  )
}

/* ─── mini property card ─── */
function MiniCard({ p, onClick }) {
  return (
    <button
      onClick={(e) => { e.stopPropagation(); onClick(p.id) }}
      className="flex items-center gap-3 w-full text-left bg-bg2 border border-border/40 rounded-xl p-2 hover:border-gold/40 transition-colors cursor-pointer group"
    >
      <img
        src={p.imagenes?.[0]}
        alt={p.titulo}
        className="w-14 h-14 rounded-lg object-cover shrink-0"
      />
      <div className="min-w-0 flex-1">
        <p className="text-text text-xs font-medium truncate group-hover:text-gold/90 transition-colors">
          {p.titulo}
        </p>
        <p className="text-gold text-xs font-semibold">{fmtPrice(p.precio, p.operacion)}</p>
      </div>
    </button>
  )
}

/* ═════════════════════════════════════════════════════
   CHAT WIDGET
   ═════════════════════════════════════════════════════ */
const WELCOME = {
  from: 'bot',
  text: '¡Bienvenido a Meridian Properties! 🏠 Soy tu asistente inmobiliario. ¿En qué zona de Barcelona buscas? ¿Alquiler o compra?',
  propiedades: [],
}

export default function ChatWidget() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([WELCOME])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = useCallback(async () => {
    const text = input.trim()
    if (!text || typing) return

    setInput('')
    setMessages((prev) => [...prev, { from: 'user', text }])
    setTyping(true)

    try {
      const reply = await sendToWebhook(text)
      setMessages((prev) => [...prev, { from: 'bot', ...reply }])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          from: 'bot',
          text: 'Disculpa, ha ocurrido un error al conectar con el asistente. Por favor, inténtalo de nuevo en unos segundos.',
          propiedades: [],
        },
      ])
    } finally {
      setTyping(false)
    }
  }, [input, typing])

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  return (
    <>
      {/* ── Floating button ── */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            onClick={() => setOpen(true)}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-gold flex items-center justify-center shadow-[0_4px_24px_rgba(201,168,76,0.35)] hover:scale-110 active:scale-95 transition-transform cursor-pointer"
          >
            <MessageCircle size={24} className="text-bg" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Chat window ── */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed bottom-6 right-6 z-50 w-[380px] h-[520px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-4rem)] bg-bg2 border border-border/60 rounded-[20px] shadow-[0_8px_40px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden"
          >
            {/* ── Header ── */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-border/40 shrink-0">
              <div className="w-9 h-9 rounded-full bg-gold/15 flex items-center justify-center">
                <Bot size={18} className="text-gold" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-text text-sm font-medium">Asistente Meridian</p>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green" />
                  <span className="text-green text-[10px] tracking-wider uppercase">Online</span>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-bg3 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} className="text-text2" />
              </button>
            </div>

            {/* ── Messages ── */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scrollbar-thin">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className="max-w-[85%] space-y-2">
                    <div
                      className={`text-[13px] leading-relaxed px-4 py-2.5 ${
                        m.from === 'user'
                          ? 'bg-gold text-bg rounded-2xl rounded-br-md'
                          : 'bg-bg3 text-text rounded-2xl rounded-bl-md'
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.propiedades?.length > 0 && (
                      <div className="space-y-1.5">
                        {m.propiedades.map((p) => (
                          <MiniCard
                            key={p.id}
                            p={p}
                            onClick={(id) => {
                              setOpen(false)
                              navigate(`/propiedad/${id}`)
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start">
                  <div className="bg-bg3 rounded-2xl rounded-bl-md">
                    <TypingDots />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* ── Input ── */}
            <div className="px-4 py-3 border-t border-border/40 shrink-0">
              <div className="flex items-center gap-2 bg-bg border border-border/50 rounded-xl px-3 py-1.5 focus-within:border-gold/40 transition-colors">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKey}
                  placeholder="Escribe un mensaje..."
                  className="flex-1 bg-transparent text-text text-sm placeholder:text-text2/40 outline-none py-1.5"
                />
                <button
                  onClick={send}
                  disabled={!input.trim() || typing}
                  className="w-8 h-8 rounded-lg bg-gold hover:bg-gold/90 disabled:bg-gold/30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Send size={14} className="text-bg" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
