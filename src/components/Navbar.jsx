import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Dog, Trash2, Home, Lock } from 'lucide-react'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const links = [
    { to: '/', label: 'Home' },
    { to: '/pricing', label: 'Pricing' },
    { to: '/signup', label: 'Sign Up' },
  ]

  const active = (path) =>
    pathname === path ? 'text-brand-teal font-bold' : 'text-gray-700 hover:text-brand-teal'

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-brand-teal rounded-xl p-2 flex items-center gap-1">
            <Dog size={20} className="text-white" />
            <Trash2 size={16} className="text-white" />
          </div>
          <div className="leading-tight">
            <span className="block font-black text-brand-dark text-sm">Chrissy's</span>
            <span className="block font-semibold text-brand-teal text-xs">Get Yo Services</span>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-6">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className={`text-sm font-medium transition-colors ${active(l.to)}`}>
              {l.label}
            </Link>
          ))}
          <Link
            to="/admin/login"
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-brand-teal border border-gray-200 rounded-xl px-3 py-2 hover:border-brand-teal transition-all"
          >
            <Lock size={13} /> Admin
          </Link>
          <Link to="/signup" className="btn-primary text-sm py-2 px-5">
            Book Now
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden text-gray-700 p-2"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-4 flex flex-col gap-3">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`text-base font-medium ${active(l.to)}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </Link>
          ))}
          <Link to="/signup" className="btn-primary text-center" onClick={() => setOpen(false)}>
            Book Now
          </Link>
          {/* Admin link in mobile menu */}
          <Link
            to="/admin/login"
            className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-500 hover:text-brand-teal hover:border-brand-teal transition-all"
            onClick={() => setOpen(false)}
          >
            <Lock size={14} /> Admin Login
          </Link>
        </div>
      )}
    </nav>
  )
}
