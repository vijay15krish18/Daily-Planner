import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Lock, LogIn, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import AnimatedInput from '../components/AnimatedInput'
import { useAuth } from '../contexts/AuthContext'
import { slideUp, staggerContainer } from '../utils/animations'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }

    setIsLoading(true)

    try {
      await signIn(email, password)
      toast.success('Welcome back! 🎉')
      navigate('/dashboard')
    } catch (error) {
      toast.error(error.message || 'Invalid credentials')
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
          <p className="text-gray-600 mt-2">Plan your day, track your progress</p>
        </motion.div>

        {/* Login Card */}
        <AnimatedCard>
          <h2 className="text-2xl font-bold mb-6 text-center">Welcome Back</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatedInput
              label="Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <AnimatedInput
              label="Password"
              type="password"
              icon={Lock}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <div className="flex items-center justify-between text-sm">
              <Link 
                to="/forgot-password" 
                className="text-[#6FEDD6] hover:text-[#5dd9c4] transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <AnimatedButton
              type="submit"
              variant="primary"
              className="w-full"
              isLoading={isLoading}
              icon={LogIn}
            >
              Sign In
            </AnimatedButton>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            Don't have an account?{' '}
            <Link 
              to="/signup" 
              className="text-[#6FEDD6] hover:text-[#5dd9c4] font-semibold transition-colors"
            >
              Sign up
            </Link>
          </div>
        </AnimatedCard>

        {/* Demo credentials */}
        <motion.div
          variants={slideUp}
          className="mt-6 p-4 bg-blue-50 rounded-lg text-sm"
        >
          <p className="font-semibold mb-2">🎯 Quick Test:</p>
          <p className="text-gray-600">Create an account to get started!</p>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Login