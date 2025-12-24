import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import AnimatedCard from './AnimatedCard'

const WeeklyChart = ({ data }) => {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-800 mb-1">{payload[0].payload.day}</p>
          <p className="text-sm text-green-600">✓ Completed: {payload[0].value}</p>
          <p className="text-sm text-gray-600">Total: {payload[0].payload.total}</p>
        </div>
      )
    }
    return null
  }

  // Determine color based on completion
  const getBarColor = (item) => {
    if (item.total === 0) return '#e5e7eb'
    const rate = (item.completed / item.total) * 100
    if (rate === 100) return '#A8E6CF'
    if (rate >= 50) return '#6FEDD6'
    return '#FFD3B6'
  }

  return (
    <AnimatedCard>
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
        📊 Weekly Progress
      </h3>

      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data}>
          <XAxis 
            dataKey="day" 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            axisLine={{ stroke: '#e5e7eb' }}
          />
          <YAxis 
            tick={{ fill: '#6b7280', fontSize: 12 }}
            axisLine={{ stroke: '#e5e7eb' }}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(111, 237, 214, 0.1)' }} />
          <Bar dataKey="completed" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getBarColor(entry)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      {/* Legend */}
      <div className="flex justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-[#A8E6CF] rounded"></div>
          <span className="text-gray-600">100%</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-[#6FEDD6] rounded"></div>
          <span className="text-gray-600">50%+</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-[#FFD3B6] rounded"></div>
          <span className="text-gray-600">&lt;50%</span>
        </div>
      </div>
    </AnimatedCard>
  )
}

export default WeeklyChart