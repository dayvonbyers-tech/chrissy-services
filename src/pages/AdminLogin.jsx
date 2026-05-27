import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Dog, Trash2, Lock, AlertCircle, FlaskConical } from 'lucide-react'

const DEMO_EMAIL = 'demo@chrissyservices.com'
const DEMO_PASS = 'demo1234'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    // Demo mode — lets you see the full admin UI without Firebase setup
    if (email === DEMO_EMAIL && password === DEMO_PASS) {
      sessionStorage.setItem('demo_admin', 'true')
      navigate('/admin')
      return
    }

    try {
      await login(email, password)
      navigate('/admin')
    } catch {
      setError('Invalid credentials. Use demo login below to preview the admin panel.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = () => {
    setEmail(DEMO_EMAIL)
    setPassword(DEMO_PASS)
    setError('')
  }

  return (
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-brand-teal to-teal-700 px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="flex justify-center gap-2 mb-3">
            <div className="bg-white rounded-2xl p-3 shadow-lg flex items-center gap-2">
              <Dog size={24} className="text-brand-teal" />
              <Trash2 size={20} className="text-brand-teal" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-white">Admin Login</h1>
          <p className="text-teal-200 text-sm mt-1">Chrissy's Get Yo Services</p>
        </div>

        <form onSubmit={handleSubmit} className="card space-y-4">
          <div>
            <label className="label">Email</label>
            <input
              className="input-field"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              required
            />
          </div>
          <div>
            <label className="label flex items-center gap-1"><Lock size={13} /> Password</label>
            <input
              className="input-field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo login banner */}
        <div className="mt-4 bg-white/10 border border-white/20 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <FlaskConical size={16} className="text-yellow-300" />
            <span className="text-white font-bold text-sm">Demo Preview Mode</span>
          </div>
          <p className="text-teal-100 text-xs mb-3">
            Try the full admin dashboard right now with sample data — no setup needed.
          </p>
          <button
            type="button"
            onClick={fillDemo}
            className="w-full bg-yellow-400 text-brand-dark font-bold py-2.5 rounded-xl text-sm hover:bg-yellow-300 transition-colors"
          >
            Use Demo Login
          </button>
          <p className="text-teal-200 text-xs mt-2 text-center">
            {DEMO_EMAIL} / {DEMO_PASS}
          </p>
        </div>

        <p className="text-center text-teal-200 text-xs mt-4">
          This area is for authorized staff only.
        </p>
      </div>
    </div>
  )
}
