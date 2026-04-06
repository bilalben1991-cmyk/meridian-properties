import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  MapPin,
  BedDouble,
  Bath,
  Maximize,
  Euro,
  Check,
  Phone,
  MessageCircle,
  CalendarCheck,
  User,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { theme } from '../config/theme'

const fade = {
  hidden: { opacity: 0, y: 20 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function PropertyPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [propiedad, setPropiedad] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    supabase
      .from('propiedades')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error: err }) => {
        if (err || !data) setError(true)
        else setPropiedad(data)
        setLoading(false)
      })
  }, [id])

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <Loader2 size={28} className="text-gold animate-spin" />
      </main>
    )
  }

  if (error || !propiedad) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center gap-4 px-8">
        <AlertCircle size={40} className="text-gold/50" />
        <h1 className="font-playfair text-2xl text-text">Propiedad no encontrada</h1>
        <p className="text-text2/50 text-[14px]">Esta propiedad no existe o ha sido eliminada.</p>
        <button
          onClick={() => navigate('/propiedades')}
          className="mt-4 text-[13px] tracking-wider uppercase text-gold border border-gold/30 px-6 py-2.5 rounded-lg hover:bg-gold/10 transition-colors cursor-pointer"
        >
          Ver propiedades
        </button>
      </main>
    )
  }

  const p = propiedad
  const formatPrice = (precio, operacion) => {
    const formatted = new Intl.NumberFormat('es-ES').format(precio)
    return operacion === 'Alquiler' ? `${formatted} €/mes` : `${formatted} €`
  }
  const pricePerM2 =
    p.operacion === 'Venta' && p.metros_m2
      ? new Intl.NumberFormat('es-ES').format(Math.round(p.precio / p.metros_m2))
      : null

  const metrics = [
    { icon: BedDouble, value: p.habitaciones, label: 'Habitaciones' },
    { icon: Bath, value: p.banos, label: 'Baños' },
    { icon: Maximize, value: `${p.metros_m2}`, label: 'm²' },
    ...(pricePerM2 ? [{ icon: Euro, value: pricePerM2, label: '€/m²' }] : []),
  ]

  return (
    <main className="min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-8">
        {/* Back */}
        <motion.button
          variants={fade}
          initial="hidden"
          animate="show"
          onClick={() => navigate('/propiedades')}
          className="flex items-center gap-2.5 text-text2/50 hover:text-gold text-[13px] tracking-wide mb-8 transition-colors cursor-pointer group"
        >
          <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
          Volver a propiedades
        </motion.button>

        {/* Hero image */}
        <motion.div
          variants={fade}
          initial="hidden"
          animate="show"
          custom={1}
          className="relative rounded-lg overflow-hidden mb-12 h-[320px] sm:h-[420px] lg:h-[500px]"
        >
          <img src={p.imagenes?.[0]} alt={p.titulo} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10]/60 via-transparent to-transparent" />

          <div className="absolute top-6 left-6 flex gap-2">
            <span
              className={`text-[11px] font-medium tracking-[0.15em] uppercase px-4 py-1.5 backdrop-blur-md ${
                p.operacion === 'Venta'
                  ? 'bg-[#c9a84c]/25 text-[#c9a84c] border border-[#c9a84c]/30'
                  : 'bg-[#60a5fa]/20 text-[#60a5fa] border border-[#60a5fa]/30'
              }`}
            >
              {p.operacion}
            </span>
            <span className="text-[11px] font-medium tracking-[0.15em] uppercase px-4 py-1.5 bg-black/30 text-white/70 border border-white/10 backdrop-blur-md">
              {p.tipo}
            </span>
          </div>
        </motion.div>

        {/* 2-col */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main */}
          <div className="lg:col-span-2 space-y-10">
            {/* Price + title */}
            <motion.div variants={fade} initial="hidden" animate="show" custom={2}>
              <span className="font-playfair text-[36px] sm:text-[42px] text-gold font-semibold block mb-3">
                {formatPrice(p.precio, p.operacion)}
              </span>
              <h1 className="font-playfair text-2xl sm:text-3xl text-text font-normal leading-snug mb-3">
                {p.titulo}
              </h1>
              <p className="text-text2/50 flex items-center gap-2 text-[14px]">
                <MapPin size={15} className="text-gold/40 shrink-0" />
                {p.direccion}, {p.zona}
              </p>
            </motion.div>

            {/* Metrics */}
            <motion.div variants={fade} initial="hidden" animate="show" custom={3} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {metrics.map((m) => (
                <div key={m.label} className="bg-[#12151c] border border-[#2a2e3a]/50 rounded-lg p-5 text-center">
                  <m.icon size={18} className="text-gold/70 mx-auto mb-2.5" />
                  <span className="text-text font-medium text-lg block">{m.value}</span>
                  <span className="text-text2/40 text-[11px] tracking-wider uppercase">{m.label}</span>
                </div>
              ))}
            </motion.div>

            {/* Description */}
            <motion.div variants={fade} initial="hidden" animate="show" custom={4}>
              <h2 className="font-playfair text-xl text-text mb-4">Descripción</h2>
              <p className="text-text2/60 leading-[1.8] text-[15px]">{p.descripcion}</p>
            </motion.div>

            {/* Characteristics */}
            {p.caracteristicas?.length > 0 && (
              <motion.div variants={fade} initial="hidden" animate="show" custom={5}>
                <h2 className="font-playfair text-xl text-text mb-4">Características</h2>
                <div className="flex flex-wrap gap-3">
                  {p.caracteristicas.map((c) => (
                    <span key={c} className="inline-flex items-center gap-2 text-[13px] text-text2/60 bg-[#12151c] border border-[#2a2e3a]/40 px-4 py-2.5 rounded-lg">
                      <Check size={13} className="text-gold" />
                      {c}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <motion.aside variants={fade} initial="hidden" animate="show" custom={3} className="lg:col-span-1">
            <div className="sticky top-28 space-y-6">
              {/* CTA */}
              <div className="bg-[#12151c] border border-[#2a2e3a]/50 rounded-xl p-7">
                <h3 className="font-playfair text-xl text-text mb-6">¿Te interesa?</h3>
                <div className="space-y-3">
                  <button className="w-full flex items-center justify-center gap-2.5 bg-gold hover:bg-[#b89740] text-[#0a0c10] font-semibold text-[13px] tracking-wider uppercase py-3.5 rounded-lg transition-colors cursor-pointer">
                    <MessageCircle size={15} />
                    Preguntar
                  </button>
                  <button className="w-full flex items-center justify-center gap-2.5 border border-gold/30 text-gold hover:bg-gold/10 font-medium text-[13px] tracking-wider uppercase py-3.5 rounded-lg transition-colors cursor-pointer">
                    <CalendarCheck size={15} />
                    Agendar visita
                  </button>
                </div>
              </div>

              {/* Agent */}
              <div className="bg-[#12151c] border border-[#2a2e3a]/50 rounded-xl p-7">
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-12 h-12 rounded-full bg-[#1a1e28] border border-[#2a2e3a]/40 flex items-center justify-center">
                    <User size={18} className="text-text2/40" />
                  </div>
                  <div>
                    <p className="text-text font-medium text-[14px]">Carlos Méndez</p>
                    <p className="text-text2/40 text-[12px]">Agente inmobiliario</p>
                  </div>
                </div>
                <a
                  href={`tel:${theme.company.phone}`}
                  className="flex items-center gap-2.5 text-[13px] text-text2/50 hover:text-gold transition-colors"
                >
                  <Phone size={14} className="text-gold/40" />
                  {theme.company.phone}
                </a>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  )
}
