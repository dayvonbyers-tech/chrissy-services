import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { user } = useAuth()
  const isDemo = sessionStorage.getItem('demo_admin') === 'true'
  if (!user && !isDemo) return <Navigate to="/admin/login" replace />
  return children
}
