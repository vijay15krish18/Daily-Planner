import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Lock, Check, AlertCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import AnimatedInput from '../components/AnimatedInput'
import { supabase } from '../config/supabase'
import { slideUp, staggerContainer } from '../utils/animations'

const ResetPassword = () => {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isValidToken, setIsValidToken] = useState(false)
  const [isCheckingToken, setIsCheckingToken] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Check if we have a valid session from the reset link
    const checkResetToken = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error || !session) {
          toast.error('Invalid or expired reset link. Please request a new one.')
          setIsValidToken(false)
          setTimeout(() => navigate('/forgot-password'), 2000)
        } else {
          setIsValidToken(true)
        }
      } catch (error) {
        console.error('Error checking token:', error)
        setIsValidToken(false)
        toast.error('Something went wrong. Please try again.')
        setTimeout(() => navigate('/forgot-password'), 2000)
      } finally {
        setIsCheckingToken(false)
      }
    }

    checkResetToken()
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!password || !confirmPassword) {
      toast.error('Please fill in all fields')
      return
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: password
      })

      if (error) throw error

      toast.success('Password updated successfully!')
      
      // Wait a moment then redirect to login
      setTimeout(() => {
        navigate('/login')
      }, 1500)

    } catch (error) {
      console.error('Reset password error:', error)
      toast.error(error.message || 'Failed to update password. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Loading state while checking token
  if (isCheckingToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center p-4">
        <AnimatedCard>
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#6FEDD6] mx-auto mb-4"></div>
            <p className="text-gray-600">Verifying reset link...</p>
          </div>
        </AnimatedCard>
      </div>
    )
  }

  // Invalid token state
  if (!isValidToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center p-4">
        <AnimatedCard>
          <div className="text-center py-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Invalid Reset Link</h2>
            <p className="text-gray-600">
              This link has expired or is invalid. Redirecting...
            </p>
          </div>
        </AnimatedCard>
      </div>
    )
  }

  // Valid token - show reset form
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        <AnimatedCard>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#6FEDD6] to-[#B8A4E5] rounded-full mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Create New Password</h2>
            <p className="text-gray-600 mt-2 text-sm">
              Enter your new password below
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatedInput
              label="New Password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              success={password.length >= 6 ? 'Strong password' : ''}
              error={password && password.length < 6 ? 'Too short (min 6 characters)' : ''}
              required
            />

            <AnimatedInput
              label="Confirm New Password"
              type="password"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              success={confirmPassword && password === confirmPassword ? 'Passwords match' : ''}
              error={confirmPassword && password !== confirmPassword ? 'Passwords do not match' : ''}
              required
            />

            <div className="bg-blue-50 rounded-lg p-3 text-sm text-gray-700">
              <p className="font-semibold mb-1">Password requirements:</p>
              <ul className="space-y-0.5 text-xs">
                <li className={password.length >= 6 ? 'text-green-600' : ''}>
                  • At least 6 characters
                </li>
                <li className={password === confirmPassword && password ? 'text-green-600' : ''}>
                  • Passwords must match
                </li>
              </ul>
            </div>

            <AnimatedButton
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              icon={Check}
            >
              Update Password
            </AnimatedButton>
          </form>
        </AnimatedCard>
      </motion.div>
    </div>
  )
}

export default ResetPassword