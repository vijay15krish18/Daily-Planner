import { motion } from 'framer-motion'
import { CheckCircle, Clock, SkipForward, Target } from 'lucide-react'
import AnimatedCard from './AnimatedCard'

const PerformanceStats = ({ todayStats, completionRate }) => {
  const { total_tasks, completed_tasks, skipped_tasks } = todayStats
  const inProgress = total_tasks - completed_tasks - skipped_tasks

  const stats = [
    {
      label: 'Total Tasks',
      value: total_tasks,
      icon: Target,
      color: 'text-gray-700',
      bg: 'bg-gray-100'
    },
    {
      label: 'Completed',
      value: completed_tasks,
      icon: CheckCircle,
      color: 'text-green-700',
      bg: 'bg-[#A8E6CF]'
    },
    {
      label: 'In Progress',
      value: inProgress,
      icon: Clock,
      color: 'text-blue-700',
      bg: 'bg-blue-100'
    },
    {
      label: 'Skipped',
      value: skipped_tasks,
      icon: SkipForward,
      color: 'text-orange-700',
      bg: 'bg-[#FFD3B6]'
    }
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <AnimatedCard key={stat.label} delay={index * 0.1} hover={false}>
          <div className="text-center">
            <motion.div
              className={`inline-flex items-center justify-center w-12 h-12 ${stat.bg} rounded-full mb-3`}
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </motion.div>
            
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: index * 0.1 + 0.2 }}
              className="text-3xl font-bold text-gray-800 mb-1"
            >
              {stat.value}
            </motion.div>
            
            <div className="text-sm text-gray-600">{stat.label}</div>
          </div>
        </AnimatedCard>
      ))}
    </div>
  )
}

export default PerformanceStats