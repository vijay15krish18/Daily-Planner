import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import AnimatedCard from './AnimatedCard'
import { getCategoryById } from '../utils/categories'

const CategoryPerformanceChart = ({ categoryStats }) => {
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const category = getCategoryById(payload[0].payload.category)
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-gray-200">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">{category.icon}</span>
            <p className="font-semibold text-gray-800">{category.label}</p>
          </div>
          <p className="text-sm text-gray-600">Completed: {payload[0].payload.completed}/{payload[0].payload.total}</p>
          <p className="text-sm font-semibold" style={{ color: category.color }}>
            {payload[0].value}% completion
          </p>
        </div>
      )
    }
    return null
  }

  const chartData = categoryStats.map(stat => {
    const category = getCategoryById(stat.category)
    return {
      ...stat,
      name: category.label,
      color: category.color
    }
  }).sort((a, b) => b.percentage - a.percentage)

  return (
    <AnimatedCard>
      <h3 className="text-xl font-bold mb-4">📊 Category Performance (Last 30 Days)</h3>

      {chartData.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>No data yet. Start completing tasks!</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#6b7280', fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                tick={{ fill: '#6b7280', fontSize: 12 }}
                label={{ value: 'Completion %', angle: -90, position: 'insideLeft' }}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(111, 237, 214, 0.1)' }} />
              <Bar dataKey="percentage" radius={[8, 8, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {/* Legend */}
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
            {chartData.map((stat) => {
              const category = getCategoryById(stat.category)
              return (
                <div key={stat.category} className="flex items-center gap-2 text-sm">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: category.color }}
                  />
                  <span className="text-gray-700">{category.label}</span>
                  <span className="text-gray-500 ml-auto">{stat.percentage}%</span>
                </div>
              )
            })}
          </div>
        </>
      )}
    </AnimatedCard>
  )
}

export default CategoryPerformanceChart