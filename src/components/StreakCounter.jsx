import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'
import AnimatedCard from './AnimatedCard'

const StreakCounter = ({ streak, completionRate }) => {
  return (
    <AnimatedCard className="text-center bg-gradient-to-br from-[#6FEDD6]/20 to-[#B8A4E5]/20">
      <motion.div
        animate={{ 
          scale: [1, 1.1, 1],
          rotate: [0, 5, -5, 0]
        }}
        transition={{ 
          duration: 2, 
          repeat: Infinity,
          repeatDelay: 3
        }}
        className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-orange-400 to-red-500 rounded-full mb-4"
      >
        <Flame className="w-10 h-10 text-white" />
      </motion.div>

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.2 }}
        className="text-5xl font-bold text-gray-800 mb-2"
      >
        {streak}
      </motion.div>

      <div className="text-lg font-semibold text-gray-700 mb-1">Day Streak</div>
      <div className="text-sm text-gray-600">
        {streak === 0 ? 'Complete a task to start!' : 'Keep it going! 🔥'}
      </div>

      {/* Completion Rate Circle */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="relative inline-flex items-center justify-center">
          <svg className="w-32 h-32 transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="#e5e7eb"
              strokeWidth="8"
              fill="none"
            />
            {/* Progress circle */}
            <motion.circle
              cx="64"
              cy="64"
              r="56"
              stroke="#6FEDD6"
              strokeWidth="8"
              fill="none"
              strokeLinecap="round"
              initial={{ strokeDasharray: "0 352" }}
              animate={{ 
                strokeDasharray: `${(completionRate / 100) * 352} 352`
              }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </svg>
          
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-gray-800">{completionRate}%</div>
            <div className="text-xs text-gray-600">Today</div>
          </div>
        </div>
      </div>
    </AnimatedCard>
  )
}

export default StreakCounter