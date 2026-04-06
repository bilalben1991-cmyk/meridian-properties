import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  CalendarCheck,
  Eye,
  TrendingUp,
  Check,
  X,
  Clock,
  Calendar,
  Bot,
} from 'lucide-react'
import { supabase } from '../lib/supabase'

/* ─── demo seed ────────────────────────────────────── */
const DEMO_LEADS = [
  { nombre: 'Marta Solís', email: 'marta.solis@email.com', telefono: '+34 611 222 333', presupuesto_max: 520000, zona_preferida: 'Eixample', tipo_busqueda: 'Piso', tiene_financiacion: true, plazo_compra: '1-3 meses', puntuacion: 92, estado: 'nuevo', origen: 'chatbot' },
  { nombre: 'Javier Ruiz', email: 'javier.ruiz@email.com', telefono: '+34 622 333 444', presupuesto_max: 380000, zona_preferida: 'Gracia', tipo_busqueda: 'Piso', tiene_financiacion: true, plazo_compra: '3-6 meses', puntuacion: 78, estado: 'contactado', origen: 'chatbot' },
  { nombre: 'Laura Navarro', email: 'laura.navarro@email.com', telefono: '+34 633 444 555', presupuesto_max: 1200000, zona_preferida: 'Sarria-Sant Gervasi', tipo_busqueda: 'Casa', tiene_financiacion: false, plazo_compra: '6-12 meses', puntuacion: 65, estado: 'visita', origen: 'web' },
  { nombre: 'Marc Puig', email: 'marc.puig@email.com', telefono: '+34 644 555 666', presupuesto_max: 2100, zona_preferida: 'Sant Marti', tipo_busqueda: 'Piso', tiene_financiacion: true, plazo_compra: 'Inmediato', puntuacion: 85, estado: 'nuevo', origen: 'chatbot' },
  { nombre: 'Anna Vidal', email: 'anna.vidal@email.com', telefono: '+34 655 666 777', presupuesto_max: 450000, zona_preferida: 'Ciutat Vella', tipo_busqueda: 'Piso', tiene_financiacion: false, plazo_compra: '3-6 meses', puntuacion: 45, estado: 'contactado', origen: 'web' },
]

async function seedDemoData() {
  const { data: existingLeads } = await supabase.from('leads').select('id').limit(1)
  if (existingLeads && existingLeads.length > 0) return

  const { data: insertedLeads } = await supabase.from('leads').insert(DEMO_LEADS).select('id')
  if (!insertedLeads) return

  const { data: props } = await supabase.from('propiedades').select('id').limit(4)
  if (!props || props.length === 0) return

  const now = new Date()
  const demoVisitas = [
    { lead_id: insertedLeads[0].id, propiedad_id: props[0]?.id, fecha_hora: new Date(now.getTime() + 86400000).toISOString(), estado: 'confirmada' },
    { lead_id: insertedLeads[1].id, propiedad_id: props[1]?.id, fecha_hora: new Date(now.getTime() + 172800000).toISOString(), estado: 'pendiente' },
    { lead_id: insertedLeads[2].id, propiedad_id: props[2]?.id, fecha_hora: new Date(now.getTime() + 259200000).toISOString(), estado: 'confirmada' },
    { lead_id: insertedLeads[3].id, propiedad_id: props[3]?.id, fecha_hora: new Date(now.getTime() + 345600000).toISOString(), estado: 'pendiente' },
  ]
  await supabase.from('visitas').insert(demoVisitas)
}

/* ─── helpers ──────────────────────────────────────── */
const fmt = (n) => new Intl.NumberFormat('es-ES').format(n)

const estadoBadge = {
  nuevo:      'bg-blue/15 text-blue border-blue/25',
  contactado: 'bg-gold/15 text-gold border-gold/25',
  visita:     'bg-green/15 text-green border-green/25',
}

function scoreColor(s) {
  if (s >= 80) return 'bg-green'
  if (s >= 60) return 'bg-gold'
  return 'bg-text2/40'
}

function scoreText(s) {
  if (s >= 80) return 'text-green'
  if (s >= 60) return 'text-gold'
  return 'text-text2'
}

const fade = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.07 },
  }),
}

/* ═════════════════════════════════════════════════════
   DASHBOARD PAGE
   ═════════════════════════════════════════════════════ */
export default function DashboardPage() {
  const [tab, setTab] = useState('leads')
  const [leads, setLeads] = useState([])
  const [visitas, setVisitas] = useState([])
  const [loading, setLoading] = useState(true)
  const seeded = useRef(false)

  /* ── initial load + seed ── */
  useEffect(() => {
    async function init() {
      if (!seeded.current) {
        seeded.current = true
        await seedDemoData()
      }
      await fetchData()
      setLoading(false)
    }
    init()
  }, [])

  async function fetchData() {
    const [leadsRes, visitasRes] = await Promise.all([
      supabase.from('leads').select('*').order('created_at', { ascending: false }),
      supabase
        .from('visitas')
        .select('*, leads(nombre, email), propiedades(titulo)')
        .order('fecha_hora', { ascending: true }),
    ])
    if (leadsRes.data) setLeads(leadsRes.data)
    if (visitasRes.data) setVisitas(visitasRes.data)
  }

  /* ── realtime subscription for new leads ── */
  useEffect(() => {
    const channel = supabase
      .channel('leads-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'leads' }, (payload) => {
        setLeads((prev) => [payload.new, ...prev])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  /* ── stats ── */
  const statCards = [
    { icon: Users, label: 'Leads semana', value: leads.length, change: '+23%' },
    { icon: CalendarCheck, label: 'Visitas agendadas', value: visitas.length, change: '+12%' },
    { icon: Eye, label: 'Visitas web hoy', value: 147, change: '+8%' },
    { icon: TrendingUp, label: 'Conversión', value: '18%', change: '+3.2%' },
  ]

  const formatDate = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
  }
  const formatDateTime = (iso) => {
    const d = new Date(iso)
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
  }

  return (
    <main className="min-h-screen pt-28 pb-20 px-8">
      <div className="max-w-7xl mx-auto">
        {/* ── Header ── */}
        <motion.div variants={fade} initial="hidden" animate="show" className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <div>
            <span className="text-gold text-xs tracking-[0.3em] uppercase block mb-2">Dashboard</span>
            <h1 className="font-playfair text-4xl sm:text-5xl font-medium">Panel del Agente</h1>
          </div>
          <div className="flex items-center gap-2 bg-green/10 border border-green/25 text-green text-xs font-medium tracking-wider uppercase px-4 py-2 rounded-full self-start sm:self-auto">
            <Bot size={14} />
            Chatbot activo
          </div>
        </motion.div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          {statCards.map((s, i) => (
            <motion.div
              key={s.label}
              variants={fade}
              initial="hidden"
              animate="show"
              custom={i + 1}
              className="bg-bg2 border border-border/50 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between mb-3">
                <s.icon size={20} className="text-gold" />
                <span className="text-green text-xs font-medium">{s.change}</span>
              </div>
              <span className="text-2xl text-text font-semibold block">{typeof s.value === 'number' ? fmt(s.value) : s.value}</span>
              <span className="text-text2 text-xs tracking-wider uppercase">{s.label}</span>
            </motion.div>
          ))}
        </div>

        {/* ── Tabs ── */}
        <motion.div variants={fade} initial="hidden" animate="show" custom={5} className="flex gap-2 mb-8">
          {[
            { key: 'leads', label: `Leads (${leads.length})` },
            { key: 'visitas', label: `Visitas (${visitas.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`text-sm font-medium tracking-wider px-5 py-2.5 rounded-full transition-all duration-200 cursor-pointer ${
                tab === t.key
                  ? 'bg-gold/15 text-gold border border-gold/30'
                  : 'bg-bg2 text-text2 border border-border/50 hover:text-text'
              }`}
            >
              {t.label}
            </button>
          ))}
        </motion.div>

        {/* ── Content ── */}
        {loading ? (
          <div className="text-text2 text-sm py-20 text-center">Cargando datos...</div>
        ) : (
          <AnimatePresence mode="wait">
            {tab === 'leads' ? (
              <motion.div
                key="leads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
              >
                {leads.length === 0 ? (
                  <p className="text-text2 text-center py-16">No hay leads todavía.</p>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-border/50">
                    <table className="w-full text-sm text-left">
                      <thead>
                        <tr className="bg-bg2 text-text2 text-xs tracking-wider uppercase">
                          <th className="px-5 py-4 font-medium">Lead</th>
                          <th className="px-5 py-4 font-medium">Presupuesto</th>
                          <th className="px-5 py-4 font-medium">Zona</th>
                          <th className="px-5 py-4 font-medium text-center">Financiación</th>
                          <th className="px-5 py-4 font-medium">Plazo</th>
                          <th className="px-5 py-4 font-medium">Puntuación</th>
                          <th className="px-5 py-4 font-medium">Estado</th>
                          <th className="px-5 py-4 font-medium">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/30">
                        {leads.map((l) => (
                          <tr key={l.id} className="hover:bg-bg2/50 transition-colors">
                            {/* Lead */}
                            <td className="px-5 py-4">
                              <span className="text-text font-medium block">{l.nombre}</span>
                              <span className="text-text2 text-xs">{l.email}</span>
                            </td>
                            {/* Presupuesto */}
                            <td className="px-5 py-4 text-text">
                              {l.presupuesto_max ? `${fmt(l.presupuesto_max)} €` : '—'}
                            </td>
                            {/* Zona */}
                            <td className="px-5 py-4 text-text2">{l.zona_preferida || '—'}</td>
                            {/* Financiación */}
                            <td className="px-5 py-4 text-center">
                              {l.tiene_financiacion ? (
                                <Check size={16} className="text-green mx-auto" />
                              ) : (
                                <X size={16} className="text-text2/40 mx-auto" />
                              )}
                            </td>
                            {/* Plazo */}
                            <td className="px-5 py-4 text-text2 text-xs">{l.plazo_compra || '—'}</td>
                            {/* Puntuación */}
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="w-16 h-1.5 bg-bg3 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${scoreColor(l.puntuacion)}`}
                                    style={{ width: `${l.puntuacion}%` }}
                                  />
                                </div>
                                <span className={`text-xs font-medium ${scoreText(l.puntuacion)}`}>
                                  {l.puntuacion}
                                </span>
                              </div>
                            </td>
                            {/* Estado */}
                            <td className="px-5 py-4">
                              <span className={`inline-flex text-[11px] font-medium tracking-wider uppercase px-3 py-1 rounded-full border ${estadoBadge[l.estado] || 'bg-bg3 text-text2 border-border'}`}>
                                {l.estado}
                              </span>
                            </td>
                            {/* Fecha */}
                            <td className="px-5 py-4 text-text2 text-xs whitespace-nowrap">
                              {formatDate(l.created_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="visitas"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {visitas.length === 0 ? (
                  <p className="text-text2 text-center py-16">No hay visitas agendadas.</p>
                ) : (
                  visitas.map((v) => (
                    <div
                      key={v.id}
                      className="bg-bg2 border border-border/50 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      {/* Calendar icon */}
                      <div className="w-11 h-11 rounded-xl bg-gold/10 flex items-center justify-center shrink-0">
                        <Calendar size={20} className="text-gold" />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-text font-medium text-sm">
                          {v.leads?.nombre || 'Lead desconocido'}
                        </p>
                        <p className="text-text2 text-xs truncate">
                          {v.propiedades?.titulo || 'Propiedad no especificada'}
                        </p>
                      </div>

                      {/* Date/time */}
                      <div className="flex items-center gap-1.5 text-text2 text-xs shrink-0">
                        <Clock size={13} className="text-gold/50" />
                        {formatDateTime(v.fecha_hora)}
                      </div>

                      {/* Status badge */}
                      <span
                        className={`inline-flex text-[11px] font-medium tracking-wider uppercase px-3 py-1 rounded-full border shrink-0 ${
                          v.estado === 'confirmada'
                            ? 'bg-green/15 text-green border-green/25'
                            : 'bg-gold/15 text-gold border-gold/25'
                        }`}
                      >
                        {v.estado}
                      </span>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </main>
  )
}
