import { motion } from 'framer-motion'
import { useState } from 'react'

const AnimatedButton = ({ 
  children, 
  onClick, 
  variant = 'primary',
  isLoading = false,
  disabled = false,
  icon: Icon,
  className = '',
  ...props 
}) => {
  const [ripples, setRipples] = useState([])

  const handleClick = (e) => {
    if (disabled || isLoading) return

    // Create ripple effect
    const button = e.currentTarget
    const rect = button.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    const x = e.clientX - rect.left - size / 2
    const y = e.clientY - rect.top - size / 2

    const newRipple = {
      x,
      y,
      size,
      id: Date.now()
    }

    setRipples([...ripples, newRipple])

    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newRipple.id))
    }, 600)

    onClick?.(e)
  }

  const variants = {
    primary: 'btn-primary',
    secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300',
    success: 'bg-[#A8E6CF] text-gray-800 hover:bg-[#92d9ba]',
    danger: 'bg-[#FF9B9B] text-white hover:bg-[#ff8585]',
  }

  return (
    <motion.button
      whileHover={{ scale: disabled || isLoading ? 1 : 1.02, y: -2 }}
      whileTap={{ scale: disabled || isLoading ? 1 : 0.98 }}
      onClick={handleClick}
      disabled={disabled || isLoading}
      className={`
        btn ${variants[variant]} 
        relative overflow-hidden
        flex items-center justify-center gap-2
        ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Ripple effect */}
      {ripples.map(ripple => (
        <motion.span
          key={ripple.id}
          className="absolute rounded-full bg-white/30"
          initial={{
            width: ripple.size,
            height: ripple.size,
            x: ripple.x,
            y: ripple.y,
            opacity: 1,
            scale: 0
          }}
          animate={{
            scale: 2,
            opacity: 0
          }}
          transition={{ duration: 0.6 }}
        />
      ))}

      {/* Loading spinner */}
      {isLoading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
        />
      )}

      {/* Icon */}
      {Icon && !isLoading && (
        <motion.div
          whileHover={{ rotate: 15 }}
          transition={{ duration: 0.2 }}
        >
          <Icon className="w-5 h-5" />
        </motion.div>
      )}

      {/* Button text */}
      <span>{children}</span>
    </motion.button>
  )
}

export default AnimatedButton