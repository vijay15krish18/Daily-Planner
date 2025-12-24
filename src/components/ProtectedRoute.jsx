import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import LoadingSpinner from './LoadingSpinner'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return user ? children : <Navigate to="/login" />
}

export default ProtectedRoute