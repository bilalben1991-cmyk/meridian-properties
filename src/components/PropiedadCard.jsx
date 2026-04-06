import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, BedDouble, Bath, Maximize } from 'lucide-react'

function formatPrice(precio, operacion) {
  const formatted = new Intl.NumberFormat('es-ES').format(precio)
  return operacion === 'Alquiler' ? `${formatted} €/mes` : `${formatted} €`
}

export default function PropiedadCard({ propiedad: p, index = 0 }) {
  const navigate = useNavigate()

  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onClick={() => navigate(`/propiedad/${p.id}`)}
      className="group cursor-pointer bg-[#12151c] rounded-lg overflow-hidden hover:shadow-[0_8px_40px_rgba(0,0,0,0.3)] transition-all duration-500"
    >
      {/* Image — 280px with price overlay */}
      <div className="relative h-[280px] overflow-hidden">
        <img
          src={p.imagenes?.[0]}
          alt={p.titulo}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        {/* Badges */}
        <div className="absolute top-5 left-5 flex gap-2">
          <span
            className={`text-[11px] font-medium tracking-[0.15em] uppercase px-3.5 py-1.5 backdrop-blur-md ${
              p.operacion === 'Venta'
                ? 'bg-[#c9a84c]/25 text-[#c9a84c] border border-[#c9a84c]/30'
                : 'bg-[#60a5fa]/20 text-[#60a5fa] border border-[#60a5fa]/30'
            }`}
          >
            {p.operacion}
          </span>
        </div>

        {/* Price on image */}
        <div className="absolute bottom-5 left-5">
          <span className="font-playfair text-[28px] text-white font-semibold drop-shadow-lg">
            {formatPrice(p.precio, p.operacion)}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        <h3 className="font-playfair text-[17px] text-text leading-snug mb-2 group-hover:text-gold transition-colors duration-300">
          {p.titulo}
        </h3>
        <p className="text-text2/70 text-[13px] flex items-center gap-1.5 mb-5">
          <MapPin size={13} className="text-gold/50 shrink-0" />
          {p.zona} · {p.direccion}
        </p>

        {/* Separator + Stats */}
        <div className="border-t border-[#2a2e3a]/60 pt-4 flex items-center gap-6">
          <div className="flex items-center gap-1.5 text-text2/60 text-[13px]">
            <BedDouble size={14} className="text-text2/40" />
            <span>{p.habitaciones} hab.</span>
          </div>
          <div className="flex items-center gap-1.5 text-text2/60 text-[13px]">
            <Bath size={14} className="text-text2/40" />
            <span>{p.banos} baños</span>
          </div>
          <div className="flex items-center gap-1.5 text-text2/60 text-[13px]">
            <Maximize size={14} className="text-text2/40" />
            <span>{p.metros_m2} m²</span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
