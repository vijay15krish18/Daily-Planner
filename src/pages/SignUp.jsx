import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, UserPlus, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import AnimatedInput from '../components/AnimatedInput'
import { useAuth } from '../contexts/AuthContext'
import { slideUp, staggerContainer } from '../utils/animations'

const SignUp = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!email || !password || !confirmPassword) {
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
      await signUp(email, password)
      toast.success('Account created! Check your email to verify.')
      navigate('/login')
    } catch (error) {
      toast.error(error.message || 'Failed to create account')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center p-4">
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        {/* Logo */}
        <motion.div variants={slideUp} className="text-center mb-8">
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#6FEDD6] to-[#B8A4E5] rounded-full mb-4"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-[#6FEDD6] to-[#B8A4E5] bg-clip-text text-transparent">
            Daily Planner
          </h1>
          <p className="text-gray-600 mt-2">Start your productivity journey</p>
        </motion.div>

        {/* Sign Up Card */}
        <AnimatedCard>
          <h2 className="text-2xl font-bold mb-6 text-center">Create Account</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatedInput
              label="Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              success={email.includes('@') && email.includes('.') ? 'Valid email' : ''}
              required
            />

            <AnimatedInput
              label="Password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              success={password.length >= 6 ? 'Strong password' : ''}
              error={password && password.length < 6 ? 'Too short' : ''}
              required
            />

            <AnimatedInput
              label="Confirm Password"
              type="password"
              icon={Lock}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              success={confirmPassword && password === confirmPassword ? 'Passwords match' : ''}
              error={confirmPassword && password !== confirmPassword ? 'Passwords do not match' : ''}
              required
            />

            <AnimatedButton
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              icon={UserPlus}
            >
              Create Account
            </AnimatedButton>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link 
              to="/login" 
              className="text-[#6FEDD6] hover:text-[#5dd9c4] font-semibold transition-colors"
            >
              Sign in
            </Link>
          </div>
        </AnimatedCard>

        {/* Info */}
        <motion.div
          variants={slideUp}
          className="mt-6 p-4 bg-[#A8E6CF]/20 rounded-lg text-sm"
        >
          <p className="font-semibold mb-2">✨ What you'll get:</p>
          <ul className="space-y-1 text-gray-700">
            <li>• Personal task management</li>
            <li>• Performance tracking</li>
            <li>• Real-time notifications</li>
            <li>• Beautiful, calm interface</li>
          </ul>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default SignUp