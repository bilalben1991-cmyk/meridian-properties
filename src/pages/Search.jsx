import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search as SearchIcon, SlidersHorizontal } from 'lucide-react'
import { supabase } from '../lib/supabase'
import PropiedadCard from '../components/PropiedadCard'

const ZONAS = [
  'Todas',
  'Eixample',
  'Gracia',
  'Sant Marti',
  'Sarria-Sant Gervasi',
  'Ciutat Vella',
  'Les Corts',
  'Hospitalet',
]

const TIPOS = ['Todos', 'Piso', 'Casa', 'Local', 'Oficina']
const OPERACIONES = ['Todas', 'Venta', 'Alquiler']

const selectClass =
  'bg-[#0a0c10] border border-[#2a2e3a]/60 text-text text-[13px] rounded-lg px-4 py-3 outline-none focus:border-gold/40 transition-colors duration-200 appearance-none cursor-pointer'

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [zona, setZona] = useState(searchParams.get('zona') || 'Todas')
  const [tipo, setTipo] = useState(searchParams.get('tipo') || 'Todos')
  const [operacion, setOperacion] = useState(searchParams.get('operacion') || 'Todas')
  const [query, setQuery] = useState(searchParams.get('q') || '')

  const [propiedades, setPropiedades] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPropiedades = useCallback(async () => {
    setLoading(true)

    let q = supabase
      .from('propiedades')
      .select('*')
      .eq('disponible', true)
      .order('created_at', { ascending: false })

    if (zona !== 'Todas') q = q.eq('zona', zona)
    if (tipo !== 'Todos') q = q.eq('tipo', tipo)
    if (operacion !== 'Todas') q = q.eq('operacion', operacion)

    if (query.trim()) {
      const term = `%${query.trim()}%`
      q = q.or(`titulo.ilike.${term},zona.ilike.${term},direccion.ilike.${term},descripcion.ilike.${term}`)
    }

    const { data } = await q
    setPropiedades(data || [])
    setLoading(false)
  }, [zona, tipo, operacion, query])

  useEffect(() => {
    const params = {}
    if (zona !== 'Todas') params.zona = zona
    if (tipo !== 'Todos') params.tipo = tipo
    if (operacion !== 'Todas') params.operacion = operacion
    if (query.trim()) params.q = query.trim()
    setSearchParams(params, { replace: true })
  }, [zona, tipo, operacion, query, setSearchParams])

  useEffect(() => {
    const timeout = setTimeout(fetchPropiedades, 250)
    return () => clearTimeout(timeout)
  }, [fetchPropiedades])

  return (
    <main className="min-h-screen pt-28 pb-20">
      <div className="max-w-7xl mx-auto px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <h1 className="font-playfair text-4xl sm:text-[44px] font-normal mb-3">
            Propiedades en Barcelona
          </h1>
          <div className="w-12 h-px bg-gold" />
        </motion.div>

        {/* ───── Filters ───── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-[#12151c] border border-[#2a2e3a]/50 rounded-xl p-6 mb-10"
        >
          <div className="flex items-center gap-2 text-text2/50 text-[11px] tracking-[0.2em] uppercase mb-5">
            <SlidersHorizontal size={13} className="text-gold/50" />
            Filtros
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="relative">
              <SearchIcon
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text2/30 pointer-events-none"
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar por texto..."
                className={`${selectClass} w-full pl-10`}
              />
            </div>

            <select value={zona} onChange={(e) => setZona(e.target.value)} className={`${selectClass} w-full`}>
              {ZONAS.map((z) => (
                <option key={z} value={z}>{z === 'Todas' ? 'Todas las zonas' : z}</option>
              ))}
            </select>

            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={`${selectClass} w-full`}>
              {TIPOS.map((t) => (
                <option key={t} value={t}>{t === 'Todos' ? 'Todos los tipos' : t}</option>
              ))}
            </select>

            <select value={operacion} onChange={(e) => setOperacion(e.target.value)} className={`${selectClass} w-full`}>
              {OPERACIONES.map((o) => (
                <option key={o} value={o}>{o === 'Todas' ? 'Todas las operaciones' : o}</option>
              ))}
            </select>
          </div>
        </motion.div>

        {/* ───── Results count ───── */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="text-text2/50 text-[13px] mb-10"
        >
          {loading ? (
            'Buscando...'
          ) : (
            <>
              <span className="text-gold font-medium">{propiedades.length}</span>{' '}
              {propiedades.length === 1 ? 'propiedad encontrada' : 'propiedades encontradas'}
            </>
          )}
        </motion.p>

        {/* ───── Grid / Empty state ───── */}
        {!loading && propiedades.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-28"
          >
            <p className="font-playfair text-xl text-text mb-2">No se encontraron propiedades</p>
            <p className="text-text2/50 text-[14px]">
              Prueba ajustando los filtros o busca con otros términos.
            </p>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {propiedades.map((p, i) => (
              <PropiedadCard key={p.id} propiedad={p} index={i} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
