import { motion } from 'framer-motion'
import { CATEGORIES, getCategoryById } from '../utils/categories'
import AnimatedCard from './AnimatedCard'

const CategoryStats = ({ tasks }) => {
  // Calculate stats per category
  const categoryStats = CATEGORIES.map(category => {
    const categoryTasks = tasks.filter(task => task.category === category.id)
    const completed = categoryTasks.filter(task => task.status === 'done').length
    const total = categoryTasks.length
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

    return {
      ...category,
      total,
      completed,
      percentage
    }
  }).filter(stat => stat.total > 0) // Only show categories with tasks
  .sort((a, b) => b.total - a.total) // Sort by most tasks

  if (categoryStats.length === 0) {
    return null
  }

  return (
    <AnimatedCard>
      <h3 className="text-xl font-bold mb-4">📊 Category Breakdown</h3>
      
      <div className="space-y-3">
        {categoryStats.map((stat, index) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative"
          >
            {/* Category Header */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">{stat.icon}</span>
                <span className="font-medium text-gray-800">{stat.label}</span>
              </div>
              <div className="text-sm font-semibold" style={{ color: stat.color }}>
                {stat.completed}/{stat.total} ({stat.percentage}%)
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stat.percentage}%` }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                className="h-full rounded-full"
                style={{ backgroundColor: stat.color }}
              />
            </div>
          </motion.div>
        ))}
      </div>
    </AnimatedCard>
  )
}

export default CategoryStats