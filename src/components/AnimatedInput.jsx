import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { AlertCircle, Check } from 'lucide-react'

const AnimatedInput = ({
  label,
  type = 'text',
  error,
  success,
  icon: Icon,
  className = '',
  value,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false)
  const hasValue = value && value.length > 0

  return (
    <div className={`relative ${className}`}>
      {/* Input wrapper */}
      <motion.div
        className="relative"
        animate={{
          scale: isFocused ? 1.01 : 1
        }}
        transition={{ duration: 0.2 }}
      >
        {/* Icon */}
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10">
            <Icon className="w-5 h-5" />
          </div>
        )}

        {/* Input field */}
        <input
          type={type}
          value={value}
          className={`
            input
            ${Icon ? 'pl-10' : ''}
            ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}
            ${success ? 'border-green-400 focus:border-green-500 focus:ring-green-200' : ''}
          `}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder=" "
          {...props}
        />

        {/* Floating label */}
        <motion.label
          className={`
            absolute pointer-events-none
            transition-all duration-200
            ${Icon ? 'left-10' : 'left-3'}
            ${isFocused || hasValue
              ? '-top-2.5 text-xs bg-white px-2 text-[#6FEDD6] font-medium' 
              : 'top-1/2 -translate-y-1/2 text-gray-500'
            }
          `}
        >
          {label}
        </motion.label>

        {/* Validation icons */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500"
            >
              <AlertCircle className="w-5 h-5" />
            </motion.div>
          )}

          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500"
            >
              <Check className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Focus border animation */}
        <motion.div
          className="absolute bottom-0 left-0 h-0.5 bg-[#6FEDD6]"
          initial={{ width: 0 }}
          animate={{ width: isFocused ? '100%' : 0 }}
          transition={{ duration: 0.3 }}
        />
      </motion.div>

      {/* Error/Success message */}
      <AnimatePresence>
        {(error || success) && (
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`text-sm mt-1 ml-1 ${error ? 'text-red-500' : 'text-green-500'}`}
          >
            {error || success}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AnimatedInput