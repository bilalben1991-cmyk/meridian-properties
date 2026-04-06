import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search,
  BrainCircuit,
  BarChart3,
  CalendarCheck,
  Gem,
  ArrowRight,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import { theme } from '../config/theme'
import PropiedadCard from '../components/PropiedadCard'

/* ───── animation ───── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] },
  }),
}

/* ───── data ───── */
const zonas = [
  { name: 'Eixample', img: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=80' },
  { name: 'Gracia', label: 'Gràcia', img: 'https://images.unsplash.com/photo-1464790719320-516ecd75af6c?w=800&q=80' },
  { name: 'Sarria-Sant Gervasi', label: 'Sarrià', img: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&q=80' },
  { name: 'Ciutat Vella', img: 'https://images.unsplash.com/photo-1562883676-8c7feb83f09b?w=800&q=80' },
]

const services = [
  { icon: BrainCircuit, title: 'Asistente IA 24/7', desc: 'Búsqueda inteligente de propiedades adaptada a tus preferencias.' },
  { icon: BarChart3, title: 'Análisis de mercado', desc: 'Datos actualizados sobre tendencias y precios en Barcelona.' },
  { icon: CalendarCheck, title: 'Visitas inmediatas', desc: 'Agenda visitas directamente desde la plataforma sin esperas.' },
  { icon: Gem, title: 'Selección curada', desc: 'Cada propiedad verificada y seleccionada por expertos.' },
]

/* ═════════════════════════════════════════════════════
   HOME PAGE
   ═════════════════════════════════════════════════════ */
export default function Home() {
  const navigate = useNavigate()
  const [propiedades, setPropiedades] = useState([])

  const [heroOp, setHeroOp] = useState('Venta')
  const [heroZona, setHeroZona] = useState('Todas')
  const [heroTipo, setHeroTipo] = useState('Todos')

  useEffect(() => {
    supabase
      .from('propiedades')
      .select('*')
      .eq('destacada', true)
      .eq('disponible', true)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => { if (data) setPropiedades(data) })
  }, [])

  const handleHeroSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (heroOp !== 'Todas') params.set('operacion', heroOp)
    if (heroZona !== 'Todas') params.set('zona', heroZona)
    if (heroTipo !== 'Todos') params.set('tipo', heroTipo)
    navigate(`/propiedades?${params.toString()}`)
  }

  const selectBase =
    'bg-transparent text-[#0a0c10] text-[13px] font-medium outline-none cursor-pointer appearance-none pr-4'

  return (
    <>
      {/* ═══════════ HERO ═══════════ */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1583422409516-2895a77efded?w=1600&q=80"
            alt="Barcelona skyline"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#0a0c10]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0c10] via-transparent to-[#0a0c10]/30" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-8 flex flex-col items-center text-center">
          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="text-gold/90 text-[13px] tracking-[0.4em] uppercase mb-6"
          >
            Inmobiliaria de lujo
          </motion.p>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={1}
            className="font-playfair text-[clamp(2.5rem,6vw,5rem)] font-normal leading-[1.1] mb-6 text-white max-w-4xl"
          >
            Propiedades excepcionales<br />
            en <em className="text-gold" style={{ fontStyle: 'italic' }}>Barcelona</em>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={2}
            className="text-white/60 text-lg max-w-xl mb-14 leading-relaxed"
          >
            Descubre nuestra selección exclusiva de propiedades en los mejores
            barrios de la ciudad condal.
          </motion.p>

          {/* Search bar */}
          <motion.form
            onSubmit={handleHeroSearch}
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={3}
            className="inline-flex items-center bg-white/95 backdrop-blur-sm rounded-xl overflow-hidden shadow-[0_8px_40px_rgba(0,0,0,0.25)]"
          >
            <div className="px-6 py-4 border-r border-[#e5e5e5]">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#999] mb-1">Operación</label>
              <select value={heroOp} onChange={(e) => setHeroOp(e.target.value)} className={selectBase}>
                <option>Venta</option>
                <option>Alquiler</option>
              </select>
            </div>

            <div className="px-6 py-4 border-r border-[#e5e5e5]">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#999] mb-1">Zona</label>
              <select value={heroZona} onChange={(e) => setHeroZona(e.target.value)} className={selectBase}>
                <option value="Todas">Todas las zonas</option>
                <option>Eixample</option>
                <option>Gracia</option>
                <option>Sant Marti</option>
                <option>Sarria-Sant Gervasi</option>
                <option>Ciutat Vella</option>
                <option>Les Corts</option>
              </select>
            </div>

            <div className="px-6 py-4 border-r border-[#e5e5e5]">
              <label className="block text-[10px] tracking-[0.2em] uppercase text-[#999] mb-1">Tipo</label>
              <select value={heroTipo} onChange={(e) => setHeroTipo(e.target.value)} className={selectBase}>
                <option value="Todos">Todos</option>
                <option>Piso</option>
                <option>Casa</option>
                <option>Local</option>
                <option>Oficina</option>
              </select>
            </div>

            <button
              type="submit"
              className="bg-gold hover:bg-[#b89740] text-[#0a0c10] font-semibold text-[13px] tracking-wider uppercase px-8 py-4 flex items-center gap-2 transition-colors cursor-pointer mx-2 my-2 rounded-lg"
            >
              <Search size={16} />
              Buscar
            </button>
          </motion.form>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          <span className="text-white/30 text-[10px] tracking-[0.3em] uppercase">Descubrir</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
        </div>
      </section>

      {/* ═══════════ PROPIEDADES DESTACADAS ═══════════ */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-playfair text-4xl sm:text-[44px] font-normal mb-4">
              Selección exclusiva
            </h2>
            <div className="w-12 h-px bg-gold mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {propiedades.map((p, i) => (
              <PropiedadCard key={p.id} propiedad={p} index={i} />
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="text-center mt-14"
          >
            <button
              onClick={() => navigate('/propiedades')}
              className="inline-flex items-center gap-2 text-[13px] tracking-[0.15em] uppercase text-text2 hover:text-gold transition-colors cursor-pointer group"
            >
              Ver todas las propiedades
              <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* ═══════════ VENDE TU PROPIEDAD ═══════════ */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7 }}
            >
              <span className="text-gold text-[12px] tracking-[0.3em] uppercase block mb-4">
                Servicios
              </span>
              <h2 className="font-playfair text-4xl sm:text-[44px] font-normal leading-[1.15] mb-6">
                ¿Deseas vender<br />tu propiedad?
              </h2>
              <p className="text-text2 text-[16px] leading-relaxed mb-8 max-w-md">
                Nuestro equipo de expertos valorará tu propiedad de forma gratuita
                y te acompañará durante todo el proceso de venta, garantizando el
                mejor resultado posible.
              </p>
              <button
                onClick={() => {}}
                className="inline-flex items-center gap-3 bg-gold hover:bg-[#b89740] text-[#0a0c10] font-semibold text-[13px] tracking-wider uppercase px-8 py-4 rounded-lg transition-colors cursor-pointer"
              >
                Solicita una valoración gratuita
                <ArrowRight size={15} />
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="relative"
            >
              <div className="rounded-lg overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80"
                  alt="Propiedad de lujo"
                  className="w-full h-[420px] object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-4 w-24 h-24 border border-gold/20 rounded-lg -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══════════ ZONAS DE BARCELONA ═══════════ */}
      <section className="py-24 bg-[#12151c]/50">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-playfair text-4xl sm:text-[44px] font-normal mb-4">
              Zonas de Barcelona
            </h2>
            <div className="w-12 h-px bg-gold mx-auto" />
          </motion.div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {zonas.map((z, i) => (
              <motion.button
                key={z.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                onClick={() => navigate(`/propiedades?zona=${encodeURIComponent(z.name)}`)}
                className="group relative h-64 rounded-lg overflow-hidden cursor-pointer"
              >
                <img
                  src={z.img}
                  alt={z.label || z.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/25 transition-colors duration-500" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-playfair text-[22px] text-white tracking-wide">
                    {z.label || z.name}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ SERVICIOS ═══════════ */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-playfair text-4xl sm:text-[44px] font-normal mb-4">
              Nuestros servicios
            </h2>
            <div className="w-12 h-px bg-gold mx-auto" />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="text-center group p-8"
              >
                <div className="w-14 h-14 rounded-full border border-[#2a2e3a] flex items-center justify-center mx-auto mb-6 group-hover:border-gold/40 transition-colors duration-300">
                  <s.icon size={22} className="text-gold" />
                </div>
                <h3 className="font-playfair text-[17px] text-text mb-3">{s.title}</h3>
                <p className="text-text2/60 text-[13px] leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer className="border-t border-[#2a2e3a]/40 bg-[#0a0c10]">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Col 1 — Brand */}
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-9 h-9 rounded-lg bg-gold flex items-center justify-center">
                  <span className="font-playfair text-lg font-bold text-[#0a0c10] leading-none">M</span>
                </div>
                <div className="flex flex-col leading-none">
                  <span className="font-playfair text-[14px] tracking-[0.2em] text-text">MERIDIAN</span>
                  <span className="text-[9px] tracking-[0.3em] text-text2 uppercase mt-0.5">Properties</span>
                </div>
              </div>
              <p className="text-text2/60 text-[13px] leading-relaxed max-w-[280px]">
                Especialistas en propiedades de lujo en Barcelona.
                Más de 10 años de experiencia en el mercado inmobiliario premium.
              </p>
            </div>

            {/* Col 2 — Contacto */}
            <div>
              <h4 className="text-[12px] tracking-[0.25em] uppercase text-text2 mb-5">Contacto</h4>
              <ul className="space-y-3.5">
                <li className="flex items-center gap-3 text-text2/60 text-[13px]">
                  <MapPin size={14} className="text-gold/50 shrink-0" />
                  Passeig de Gràcia 55, Barcelona
                </li>
                <li>
                  <a href={`tel:${theme.company.phone}`} className="flex items-center gap-3 text-text2/60 hover:text-gold text-[13px] transition-colors">
                    <Phone size={14} className="text-gold/50 shrink-0" />
                    {theme.company.phone}
                  </a>
                </li>
                <li>
                  <a href="mailto:info@meridian.es" className="flex items-center gap-3 text-text2/60 hover:text-gold text-[13px] transition-colors">
                    <Mail size={14} className="text-gold/50 shrink-0" />
                    info@meridian.es
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3 — Links */}
            <div>
              <h4 className="text-[12px] tracking-[0.25em] uppercase text-text2 mb-5">Navegación</h4>
              <ul className="space-y-3">
                {['Inicio', 'Comprar', 'Alquilar', 'Panel'].map((l) => (
                  <li key={l}>
                    <span className="text-text2/60 hover:text-gold text-[13px] transition-colors cursor-pointer">
                      {l}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Copyright */}
          <div className="border-t border-[#2a2e3a]/40 pt-8 mt-8 text-center text-text2/40 text-[12px]">
            <p>© {new Date().getFullYear()} Meridian Properties. Todos los derechos reservados.</p>
            <p className="mt-1">
              Demo creada por <span className="text-gold/60">Tu Agencia de IA</span>
            </p>
          </div>
        </div>
      </footer>
    </>
  )
}
