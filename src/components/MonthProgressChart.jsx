import { motion } from 'framer-motion'
import AnimatedCard from './AnimatedCard'

const MonthProgressChart = ({ monthData }) => {
  const weeks = []
  let currentWeek = []
  
  monthData.forEach((day, index) => {
    currentWeek.push(day)
    if (currentWeek.length === 7 || index === monthData.length - 1) {
      weeks.push([...currentWeek])
      currentWeek = []
    }
  })

  const getColor = (day) => {
    if (day.total === 0) return '#f3f4f6'
    const percentage = (day.completed / day.total) * 100
    if (percentage === 100) return '#A8E6CF'
    if (percentage >= 75) return '#6FEDD6'
    if (percentage >= 50) return '#FFD3B6'
    if (percentage >= 25) return '#FFB8A8'
    return '#FFE5E5'
  }

  return (
    <AnimatedCard>
      <h3 className="text-xl font-bold mb-4">📅 Last 30 Days Heatmap</h3>

      <div className="space-y-2">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="flex gap-2">
            {week.map((day, dayIndex) => {
              const isToday = day.date === new Date().toISOString().split('T')[0]
              
              return (
                <motion.div
                  key={dayIndex}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: (weekIndex * 7 + dayIndex) * 0.01 }}
                  whileHover={{ scale: 1.2, zIndex: 10 }}
                  className={`
                    flex-1 aspect-square rounded-lg flex items-center justify-center
                    text-xs font-semibold cursor-pointer relative
                    ${isToday ? 'ring-2 ring-[#6FEDD6]' : ''}
                  `}
                  style={{ backgroundColor: getColor(day) }}
                  title={`${day.date}: ${day.completed}/${day.total} completed`}
                >
                  {day.day}
                  {day.total > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-[10px] font-bold text-gray-700">
                        {Math.round((day.completed / day.total) * 100)}%
                      </div>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs">
        <span className="text-gray-600">Less</span>
        <div className="flex gap-1">
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f3f4f6' }} />
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FFE5E5' }} />
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FFB8A8' }} />
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#FFD3B6' }} />
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#6FEDD6' }} />
          <div className="w-4 h-4 rounded" style={{ backgroundColor: '#A8E6CF' }} />
        </div>
        <span className="text-gray-600">More</span>
      </div>
    </AnimatedCard>
  )
}

export default MonthProgressChart