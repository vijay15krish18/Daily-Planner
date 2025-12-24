import { motion } from 'framer-motion'
import { ArrowLeft, Flame, TrendingUp, Award, Calendar, Target } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Area, AreaChart } from 'recharts'
import AnimatedButton from '../components/AnimatedButton'
import LoadingSpinner from '../components/LoadingSpinner'
import { getCategoryById } from '../utils/categories'
import { usePerformance } from '../hooks/usePerformance'
import { slideUp, staggerContainer } from '../utils/animations'

const Performance = () => {
  const navigate = useNavigate()
  const { 
    todayStats, 
    weekData, 
    monthData,
    streak, 
    weeklyStreaks,
    categoryStats,
    habitCompletion,
    completionRate, 
    goalType,
    loading 
  } = usePerformance()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFBFC] flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  // Donut chart data for today's overview
  const donutData = [
    { 
      name: 'Completed', 
      value: todayStats.completed_tasks, 
      color: '#10B981' 
    },
    { 
      name: 'Remaining', 
      value: todayStats.total_tasks - todayStats.completed_tasks - todayStats.skipped_tasks, 
      color: '#93C5FD' 
    },
    { 
      name: 'Skipped', 
      value: todayStats.skipped_tasks, 
      color: '#FCA5A5' 
    }
  ].filter(item => item.value > 0)

  console.log('Today Stats:', todayStats)
  console.log('Donut Data:', donutData)

  return (
    <div className="min-h-screen bg-[#FAFBFC]">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => navigate('/dashboard')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </motion.button>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Performance Dashboard</h1>
                <p className="text-sm text-gray-500 mt-0.5">
                  {goalType === 'week' ? 'Weekly' : 'Monthly'} insights & analytics
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Key Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Streak Card */}
            <motion.div
              variants={slideUp}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Flame className="w-5 h-5 text-orange-500" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{streak}</div>
              <div className="text-sm text-gray-500">Day Streak</div>
            </motion.div>

            {/* Completion Rate */}
            <motion.div
              variants={slideUp}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Target className="w-5 h-5 text-green-500" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{completionRate}%</div>
              <div className="text-sm text-gray-500">Today's Rate</div>
            </motion.div>

            {/* Total Completed */}
            <motion.div
              variants={slideUp}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Award className="w-5 h-5 text-blue-500" />
                </div>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">
                {weekData.reduce((sum, day) => sum + day.completed, 0)}
              </div>
              <div className="text-sm text-gray-500">This Week</div>
            </motion.div>

            {/* Weekly Streak (for monthly) */}
            {goalType === 'month' && (
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Calendar className="w-5 h-5 text-purple-500" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{weeklyStreaks}</div>
                <div className="text-sm text-gray-500">Week Streak</div>
              </motion.div>
            )}

            {/* Active Habits (for weekly) */}
            {goalType === 'week' && (
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-indigo-500" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{habitCompletion.length}</div>
                <div className="text-sm text-gray-500">Active Habits</div>
              </motion.div>
            )}
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - 2/3 width */}
            <div className="lg:col-span-2 space-y-6">
              {/* Overview Card with Donut */}
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Overview - Daily Progress</h3>
                
                {todayStats.total_tasks === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <p>No tasks today. Start adding habits!</p>
                  </div>
                ) : (
                  <div className="relative">
                    <ResponsiveContainer width="100%" height={250}>
                      <PieChart>
                        <Pie
                          data={donutData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {donutData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value, name) => [`${value} tasks`, name]}
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '1px solid #E5E7EB',
                            borderRadius: '8px',
                            padding: '8px 12px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    
                    {/* Center Text */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="flex flex-col items-center">
                        <div className="text-4xl font-bold text-gray-900">{completionRate}%</div>
                        <div className="text-sm text-gray-500">Completed</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {todayStats.completed_tasks} of {todayStats.total_tasks}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Legend */}
                {todayStats.total_tasks > 0 && (
                  <div className="flex justify-center gap-6 mt-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span className="text-sm text-gray-600">
                        Completed ({todayStats.completed_tasks})
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-blue-300"></div>
                      <span className="text-sm text-gray-600">
                        Remaining ({todayStats.total_tasks - todayStats.completed_tasks - todayStats.skipped_tasks})
                      </span>
                    </div>
                    {todayStats.skipped_tasks > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-300"></div>
                        <span className="text-sm text-gray-600">
                          Skipped ({todayStats.skipped_tasks})
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Weekly Progress Chart with Table */}
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Progress by Graph</h3>
                
                {/* Bar Chart with Table */}
                <div className="space-y-6">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 border-b border-gray-200 pb-2">
                    <div className="col-span-3 text-center">COMPLETED</div>
                    <div className="col-span-3 text-center">LEFT</div>
                    <div className="col-span-6 text-center">PROGRESS</div>
                  </div>

                  {/* Week Rows */}
                  {weekData.map((day, index) => {
                    const percentage = day.total > 0 ? Math.round((day.completed / day.total) * 100) : 0
                    const left = day.total - day.completed
                    
                    // Color based on percentage
                    const getBarColor = () => {
                      if (percentage === 100) return '#10B981'
                      if (percentage >= 75) return '#6EE7B7'
                      if (percentage >= 50) return '#FCD34D'
                      if (percentage >= 25) return '#FCA5A5'
                      return '#FEE2E2'
                    }

                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="grid grid-cols-12 gap-2 items-center"
                      >
                        {/* Day Label */}
                        <div className="col-span-3 text-center">
                          <div className="text-sm font-semibold text-gray-900">{day.completed}</div>
                          <div className="text-xs text-gray-500">{day.day}</div>
                        </div>

                        {/* Left Count */}
                        <div className="col-span-3 text-center">
                          <div className="text-sm font-semibold text-gray-900">{left}</div>
                          <div className="text-xs text-gray-500">of {day.total}</div>
                        </div>

                        {/* Progress Bar */}
                        <div className="col-span-6 flex items-center gap-2">
                          <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${percentage}%` }}
                              transition={{ duration: 0.8, delay: index * 0.1 }}
                              className="h-full flex items-center justify-end px-2"
                              style={{ backgroundColor: getBarColor() }}
                            >
                              {percentage > 15 && (
                                <span className="text-xs font-semibold text-gray-900">
                                  {percentage}%
                                </span>
                              )}
                            </motion.div>
                            {percentage <= 15 && percentage > 0 && (
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">
                                {percentage}%
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {weekData.reduce((sum, day) => sum + day.completed, 0)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Total Completed</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {weekData.reduce((sum, day) => sum + day.total, 0)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Total Goal</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {weekData.reduce((sum, day) => sum + day.total, 0) > 0
                        ? Math.round((weekData.reduce((sum, day) => sum + day.completed, 0) / weekData.reduce((sum, day) => sum + day.total, 0)) * 100)
                        : 0}%
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Completion Rate</div>
                  </div>
                </div>
              </motion.div>

              {/* Monthly Progress Table (only for monthly goal type) */}
            {goalType === 'month' && (
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Progress Overview</h3>
                
                <div className="space-y-6">
                  {/* Table Header */}
                  <div className="grid grid-cols-12 gap-2 text-xs font-medium text-gray-500 border-b border-gray-200 pb-2">
                    <div className="col-span-2 text-center">WEEK</div>
                    <div className="col-span-3 text-center">COMPLETED</div>
                    <div className="col-span-2 text-center">GOAL</div>
                    <div className="col-span-5 text-center">PROGRESS</div>
                  </div>

                  {/* Week Rows - Group by week */}
                  {Array.from({ length: Math.ceil(monthData.length / 7) }, (_, weekIndex) => {
                    const weekStart = weekIndex * 7
                    const weekEnd = Math.min(weekStart + 7, monthData.length)
                    const weekDays = monthData.slice(weekStart, weekEnd)
                    
                    const weekCompleted = weekDays.reduce((sum, day) => sum + day.completed, 0)
                    const weekTotal = weekDays.reduce((sum, day) => sum + day.total, 0)
                    const weekPercentage = weekTotal > 0 ? Math.round((weekCompleted / weekTotal) * 100) : 0
                    
                    const getBarColor = () => {
                      if (weekPercentage === 100) return '#10B981'
                      if (weekPercentage >= 75) return '#6EE7B7'
                      if (weekPercentage >= 50) return '#FCD34D'
                      if (weekPercentage >= 25) return '#FCA5A5'
                      return '#FEE2E2'
                    }

                    return (
                      <motion.div
                        key={weekIndex}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: weekIndex * 0.1 }}
                        className="grid grid-cols-12 gap-2 items-center"
                      >
                        {/* Week Number */}
                        <div className="col-span-2 text-center">
                          <div className="text-sm font-semibold text-gray-900">Week {weekIndex + 1}</div>
                        </div>

                        {/* Completed */}
                        <div className="col-span-3 text-center">
                          <div className="text-lg font-bold text-green-600">{weekCompleted}</div>
                        </div>

                        {/* Goal */}
                        <div className="col-span-2 text-center">
                          <div className="text-lg font-semibold text-gray-900">{weekTotal}</div>
                        </div>

                        {/* Progress Bar */}
                        <div className="col-span-5 flex items-center gap-2">
                          <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden relative">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${weekPercentage}%` }}
                              transition={{ duration: 0.8, delay: weekIndex * 0.1 }}
                              className="h-full flex items-center justify-end px-2"
                              style={{ backgroundColor: getBarColor() }}
                            >
                              {weekPercentage > 15 && (
                                <span className="text-xs font-semibold text-gray-900">
                                  {weekPercentage}%
                                </span>
                              )}
                            </motion.div>
                            {weekPercentage <= 15 && weekPercentage > 0 && (
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-500">
                                {weekPercentage}%
                              </span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )
                  })}
                </div>

                {/* Monthly Summary */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {monthData.reduce((sum, day) => sum + day.completed, 0)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Month Total</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">
                      {monthData.reduce((sum, day) => sum + day.total, 0)}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Month Goal</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {monthData.reduce((sum, day) => sum + day.total, 0) > 0
                        ? Math.round((monthData.reduce((sum, day) => sum + day.completed, 0) / monthData.reduce((sum, day) => sum + day.total, 0)) * 100)
                        : 0}%
                    </div>
                    <div className="text-xs text-gray-500 mt-1">Completion</div>
                  </div>
                </div>
              </motion.div>
            )}

              {/* Top 10 Habits */}
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Top 10 Daily Habits</h3>
                
                {habitCompletion.length === 0 ? (
                  <div className="text-center py-12 text-gray-400">
                    <p>No habit data yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {habitCompletion.slice(0, 10).map((habit, index) => {
                      const category = getCategoryById(habit.category)
                      return (
                        <div key={index} className="flex items-center gap-3">
                          <div className="text-gray-400 text-sm font-medium w-6">{index + 1}</div>
                          <span className="text-lg">{category.icon}</span>
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900">{habit.title}</div>
                            <div className="text-xs text-gray-500">{habit.completed}/{habit.goal} completed</div>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-semibold ${
                              habit.percentage >= 100 ? 'text-green-600' :
                              habit.percentage >= 75 ? 'text-blue-600' :
                              habit.percentage >= 50 ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {habit.percentage}%
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Right Column - 1/3 width */}
            <div className="space-y-6">
              {/* Category Performance */}
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Progress by Category</h3>
                
                {categoryStats.length === 0 ? (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    <p>No category data</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {categoryStats.map((stat, index) => {
                      const category = getCategoryById(stat.category)
                      return (
                        <div key={index}>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{category.icon}</span>
                              <span className="text-sm font-medium text-gray-700">{category.label}</span>
                            </div>
                            <span className="text-sm font-semibold" style={{ color: category.color }}>
                              {stat.percentage}%
                            </span>
                          </div>
                          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${stat.percentage}%` }}
                              transition={{ duration: 1, delay: index * 0.1 }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: category.color }}
                            />
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-xs text-gray-500">{stat.completed} completed</span>
                            <span className="text-xs text-gray-500">{stat.total} total</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </motion.div>

              {/* 30-Day Heatmap */}
              <motion.div
                variants={slideUp}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Last 30 Days</h3>
                
                <div className="grid grid-cols-7 gap-1">
                  {monthData.map((day, index) => {
                    const percentage = day.total > 0 ? (day.completed / day.total) * 100 : 0
                    const isToday = day.date === new Date().toISOString().split('T')[0]
                    
                    const getColor = () => {
                      if (day.total === 0) return '#F3F4F6'
                      if (percentage === 100) return '#10B981'
                      if (percentage >= 75) return '#6EE7B7'
                      if (percentage >= 50) return '#FCD34D'
                      if (percentage >= 25) return '#FCA5A5'
                      return '#FEE2E2'
                    }

                    return (
                      <motion.div
                        key={index}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: index * 0.01 }}
                        whileHover={{ scale: 1.3, zIndex: 10 }}
                        className={`aspect-square rounded-sm cursor-pointer ${
                          isToday ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                        }`}
                        style={{ backgroundColor: getColor() }}
                        title={`${day.date}: ${day.completed}/${day.total} (${Math.round(percentage)}%)`}
                      />
                    )
                  })}
                </div>

                {/* Heatmap Legend */}
                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-500">
                  <span>Less</span>
                  <div className="flex gap-1">
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#F3F4F6' }} />
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#FEE2E2' }} />
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#FCA5A5' }} />
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#FCD34D' }} />
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#6EE7B7' }} />
                    <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#10B981' }} />
                  </div>
                  <span>More</span>
                </div>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Performance