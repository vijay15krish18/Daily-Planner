import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { LogOut, ChevronLeft, ChevronRight, TrendingUp, Settings, Check } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import LoadingSpinner from '../components/LoadingSpinner'
import { getCategoryById } from '../utils/categories'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../config/supabase'
import { slideUp, staggerContainer } from '../utils/animations'
import { Settings as SettingsIcon, ToggleLeft, ToggleRight } from 'lucide-react'
import { set } from 'date-fns'

const Dashboard = () => {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [goalType, setGoalType] = useState('week')
  const [habits, setHabits] = useState([])
  const [tasks, setTasks] = useState({})
  const [currentPeriod, setCurrentPeriod] = useState(new Date())

  useEffect(() => {
    loadUserData()
  }, [currentPeriod])

  const loadUserData = async () => {
    try {
      setLoading(true)

      // Get user preferences
      const { data: prefs } = await supabase
        .from('user_preferences')
        .select('goal_type')
        .eq('user_id', user.id)
        .single()

      setGoalType(prefs?.goal_type || 'week')

      // Get habit templates
      const { data: habitTemplates } = await supabase
        .from('habit_templates')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)

      setHabits(habitTemplates || [])

      // Get tasks for current period
      const dates = getPeriodDates(prefs?.goal_type || 'week')
      const { data: taskData } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .gte('date', dates[0])
        .lte('date', dates[dates.length - 1])

      // Organize tasks by habit and date
      const taskMap = {}
      taskData?.forEach(task => {
        if (!taskMap[task.title]) taskMap[task.title] = {}
        taskMap[task.title][task.date] = task
      })
      setTasks(taskMap)

    } catch (error) {
      console.error('Error loading data:', error)
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const getPeriodDates = (type) => {
    const dates = []
    const start = new Date(currentPeriod)

    if (type === 'week') {
      // Get Monday of current week
      const day = start.getDay()
      const diff = start.getDate() - day + (day === 0 ? -6 : 1)
      start.setDate(diff)

      for (let i = 0; i < 7; i++) {
        const date = new Date(start)
        date.setDate(start.getDate() + i)
        dates.push(date.toISOString().split('T')[0])
      }
    } else {
      // Get first day of month
      start.setDate(1)
      const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate()

      for (let i = 0; i < daysInMonth; i++) {
        const date = new Date(start)
        date.setDate(i + 1)
        dates.push(date.toISOString().split('T')[0])
      }
    }

    return dates
  }

  const dates = getPeriodDates(goalType)

  const handleToggleTask = async (habit, dateStr) => {
    try {
      const existingTask = tasks[habit.title]?.[dateStr]

      if (existingTask) {
        // Toggle existing task
        const newStatus = existingTask.status === 'done' ? 'todo' : 'done'
        await supabase
          .from('tasks')
          .update({ status: newStatus })
          .eq('id', existingTask.id)

        // Update local state
        setTasks(prev => ({
          ...prev,
          [habit.title]: {
            ...prev[habit.title],
            [dateStr]: { ...existingTask, status: newStatus }
          }
        }))

        if (newStatus === 'done') {
          toast.success('✓ Completed!', { duration: 1000 })
        }
      } else {
        // Create new task
        const { data: newTask } = await supabase
          .from('tasks')
          .insert({
            user_id: user.id,
            title: habit.title,
            category: habit.category,
            date: dateStr,
            status: 'done',
            priority: 'medium'
          })
          .select()
          .single()

        // Update local state
        setTasks(prev => ({
          ...prev,
          [habit.title]: {
            ...prev[habit.title],
            [dateStr]: newTask
          }
        }))

        toast.success('✓ Completed!', { duration: 1000 })
      }
    } catch (error) {
      console.error('Error toggling task:', error)
      toast.error('Failed to update')
    }
  }

  const changePeriod = (direction) => {
    const newDate = new Date(currentPeriod)
    if (goalType === 'week') {
      newDate.setDate(newDate.getDate() + (direction * 7))
    } else {
      newDate.setMonth(newDate.getMonth() + direction)
    }
    setCurrentPeriod(newDate)
  }

  const goToCurrent = () => {
    setCurrentPeriod(new Date())
  }

  const handleSignOut = async () => {
    try {
      await signOut()
      toast.success('Signed out successfully')
      navigate('/login')
    } catch (error) {
      toast.error('Failed to sign out')
    }
  }

  const getPeriodTitle = () => {
    if (goalType === 'week') {
      const start = new Date(dates[0])
      const end = new Date(dates[6])
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
    } else {
      return new Date(currentPeriod).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    }
  }

  const getCompletionStats = (habit) => {
    const completed = dates.filter(date => 
      tasks[habit.title]?.[date]?.status === 'done'
    ).length
    return { completed, total: dates.length, goal: habit.goal }
  }

  const handleToggleGoalType = async () => {
    try {
      const newType = goalType === 'week' ? 'month' : 'week'
      
      await supabase
        .from('user_preferences')
        .update({ goal_type: newType })
        .eq('user_id', user.id)
      
      setGoalType(newType)
      setCurrentPeriod(new Date()) // Reset to current period
      toast.success(`Switched to ${newType}ly tracking!`)
    } catch (error) {
      console.error('Error toggling goal type:', error)
      toast.error('Failed to switch')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={slideUp} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#6FEDD6] to-[#B8A4E5] bg-clip-text text-transparent">
                {goalType === 'week' ? 'Weekly' : 'Monthly'} Habits
              </h1>
              <p className="text-gray-600 mt-1">{user?.email}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {/* Week/Month Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleToggleGoalType}
                className="px-4 py-2 bg-white border-2 border-[#6FEDD6] rounded-lg hover:bg-[#6FEDD6]/10 transition-all flex items-center gap-2 font-medium text-gray-700"
              >
                {goalType === 'week' ? (
                  <>
                    <ToggleLeft className="w-5 h-5 text-[#6FEDD6]" />
                    <span>Switch to Monthly</span>
                  </>
                ) : (
                  <>
                    <ToggleRight className="w-5 h-5 text-[#B8A4E5]" />
                    <span>Switch to Weekly</span>
                  </>
                )}
              </motion.button>

              {/* Settings Button */}
              <AnimatedButton
                onClick={() => navigate('/manage-habits')}
                variant="secondary"
                icon={SettingsIcon}
              >
                Manage Habits
              </AnimatedButton>
              
              <AnimatedButton
                onClick={() => navigate('/performance')}
                variant="primary"
                icon={TrendingUp}
              >
                Performance
              </AnimatedButton>
              
              <AnimatedButton
                onClick={handleSignOut}
                variant="secondary"
                icon={LogOut}
              >
                Sign Out
              </AnimatedButton>
            </div>
          </motion.div>

          {/* Period Navigator */}
          <AnimatedCard className="mb-6">
            <div className="flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => changePeriod(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </motion.button>

              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  {getPeriodTitle()}
                </h2>
                
                <AnimatedButton
                  onClick={goToCurrent}
                  variant="secondary"
                  className="text-sm"
                >
                  Current {goalType === 'week' ? 'Week' : 'Month'}
                </AnimatedButton>
              </div>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => changePeriod(1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </motion.button>
            </div>
          </AnimatedCard>

          {/* Habit Grid */}
          <AnimatedCard>
            {habits.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-xl text-gray-500 mb-4">No habits set up yet</p>
                <AnimatedButton
                  onClick={() => navigate('/onboarding')}
                  variant="primary"
                  icon={Settings}
                >
                  Set Up Habits
                </AnimatedButton>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b-2 border-gray-200">
                      <th className="text-left p-4 font-semibold text-gray-700 sticky left-0 bg-white z-10 min-w-[250px]">
                        Habit
                      </th>
                      <th className="text-center p-4 font-semibold text-gray-700 min-w-[100px]">
                        Goal
                      </th>
                      {dates.map((date, i) => {
                        const d = new Date(date)
                        const isToday = date === new Date().toISOString().split('T')[0]
                        
                        return (
                          <th 
                            key={i} 
                            className={`p-2 text-center min-w-[60px] ${
                              isToday ? 'bg-[#6FEDD6]/20' : ''
                            }`}
                          >
                            <div className="flex flex-col items-center">
                              <span className="text-xs text-gray-500 uppercase">
                                {d.toLocaleDateString('en-US', { weekday: 'short' })}
                              </span>
                              <span className={`text-lg font-bold ${
                                isToday ? 'text-[#6FEDD6]' : 'text-gray-700'
                              }`}>
                                {d.getDate()}
                              </span>
                            </div>
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {habits.map((habit) => {
                      const category = getCategoryById(habit.category)
                      const stats = getCompletionStats(habit)
                      const percentage = Math.round((stats.completed / stats.goal) * 100)

                      return (
                        <tr key={habit.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="p-4 sticky left-0 bg-white z-10">
                            <div className="flex items-center gap-3">
                              <span className="text-2xl">{category.icon}</span>
                              <div className="flex-1">
                                <div className="font-medium text-gray-800">
                                  {habit.title}
                                </div>
                                <div 
                                  className="text-xs px-2 py-0.5 rounded-full inline-block mt-1"
                                  style={{
                                    backgroundColor: category.bgColor,
                                    color: category.color
                                  }}
                                >
                                  {category.label}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <div className="text-sm font-semibold text-gray-800">
                              {stats.completed}/{stats.goal}
                            </div>
                            <div className={`text-xs ${
                              percentage >= 100 ? 'text-green-600' :
                              percentage >= 50 ? 'text-blue-600' :
                              'text-orange-600'
                            }`}>
                              {percentage}%
                            </div>
                          </td>
                          {dates.map((date, i) => {
                            const task = tasks[habit.title]?.[date]
                            const isChecked = task?.status === 'done'
                            const isToday = date === new Date().toISOString().split('T')[0]

                            return (
                              <td 
                                key={i} 
                                className={`p-2 text-center ${
                                  isToday ? 'bg-[#6FEDD6]/10' : ''
                                }`}
                              >
                                <motion.button
                                  whileHover={{ scale: 1.15 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleToggleTask(habit, date)}
                                  className={`
                                    w-10 h-10 rounded-lg border-2 flex items-center justify-center
                                    transition-all duration-200 mx-auto
                                    ${isChecked
                                      ? 'border-transparent shadow-md'
                                      : 'border-gray-300 hover:border-[#6FEDD6] hover:bg-gray-50'
                                    }
                                  `}
                                  style={{
                                    backgroundColor: isChecked ? category.color : 'white'
                                  }}
                                >
                                  {isChecked && (
                                    <motion.div
                                      initial={{ scale: 0, rotate: -180 }}
                                      animate={{ scale: 1, rotate: 0 }}
                                      transition={{ type: "spring", stiffness: 500, damping: 25 }}
                                    >
                                      <Check className="w-6 h-6 text-white" strokeWidth={3} />
                                    </motion.div>
                                  )}
                                </motion.button>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </AnimatedCard>

          {/* Summary */}
          {habits.length > 0 && (
            <motion.div variants={slideUp} className="mt-6 grid md:grid-cols-3 gap-4">
              <AnimatedCard className="text-center">
                <div className="text-3xl font-bold text-[#6FEDD6]">
                  {habits.length}
                </div>
                <div className="text-sm text-gray-600 mt-1">Active Habits</div>
              </AnimatedCard>

              <AnimatedCard className="text-center">
                <div className="text-3xl font-bold text-[#A8E6CF]">
                  {Object.values(tasks).reduce((sum, habitTasks) => 
                    sum + Object.values(habitTasks).filter(t => t.status === 'done').length, 0
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">Completed This {goalType === 'week' ? 'Week' : 'Month'}</div>
              </AnimatedCard>

              <AnimatedCard className="text-center">
                <div className="text-3xl font-bold text-[#B8A4E5]">
                  {Math.round(
                    (Object.values(tasks).reduce((sum, habitTasks) => 
                      sum + Object.values(habitTasks).filter(t => t.status === 'done').length, 0
                    ) / (habits.length * dates.length)) * 100
                  ) || 0}%
                </div>
                <div className="text-sm text-gray-600 mt-1">Overall Completion</div>
              </AnimatedCard>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default Dashboard