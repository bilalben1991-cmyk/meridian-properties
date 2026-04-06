import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Phone } from 'lucide-react'
import { theme } from '../config/theme'

const navLinks = [
  { to: '/', label: 'Inicio' },
  { to: '/propiedades?operacion=Venta', label: 'Comprar', match: '/propiedades' },
  { to: '/propiedades?operacion=Alquiler', label: 'Alquilar' },
  { to: '/panel', label: 'Panel' },
]

export default function Navbar({ transparent = false }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!transparent) {
      setScrolled(true)
      return
    }
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [transparent])

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-[#0a0c10]/95 backdrop-blur-xl border-b border-[#2a2e3a]/40'
          : 'bg-transparent border-b border-white/[0.06]'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-8 h-20 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3.5 group shrink-0">
          <div className="w-10 h-10 rounded-lg bg-gold flex items-center justify-center">
            <span className="font-playfair text-xl font-bold text-[#0a0c10] leading-none">M</span>
          </div>
          <div className="hidden sm:flex flex-col leading-none">
            <span className="font-playfair text-[15px] tracking-[0.25em] text-text font-medium">
              MERIDIAN
            </span>
            <span className="text-[10px] tracking-[0.35em] text-text2 uppercase mt-0.5">
              Properties
            </span>
          </div>
        </Link>

        {/* Center links */}
        <ul className="hidden lg:flex items-center gap-10 absolute left-1/2 -translate-x-1/2">
          {navLinks.map(({ to, label }) => (
            <li key={label}>
              <Link
                to={to}
                className="text-[13px] tracking-[0.18em] uppercase text-text2 hover:text-white transition-colors duration-300"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Phone */}
        <a
          href={`tel:${theme.company.phone}`}
          className="hidden md:inline-flex items-center gap-2.5 text-[13px] tracking-wide text-text2 hover:text-gold transition-colors duration-300"
        >
          <Phone size={14} className="text-gold" />
          {theme.company.phone}
        </a>
      </nav>
    </header>
  )
}
