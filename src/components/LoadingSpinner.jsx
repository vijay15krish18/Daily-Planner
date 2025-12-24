import { motion } from 'framer-motion'

const LoadingSpinner = ({ size = 'md', color = 'primary' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  }

  const colors = {
    primary: 'border-[#6FEDD6]',
    secondary: 'border-[#B8A4E5]',
    white: 'border-white',
  }

  return (
    <div className="flex items-center justify-center">
      <motion.div
        className={`
          ${sizes[size]} 
          border-4 ${colors[color]} 
          border-t-transparent 
          rounded-full
        `}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear"
        }}
      />
    </div>
  )
}

// Skeleton loading component
export const SkeletonLoader = ({ width = 'w-full', height = 'h-4', className = '' }) => {
  return (
    <div className={`${width} ${height} ${className} shimmer rounded`} />
  )
}

export default LoadingSpinner