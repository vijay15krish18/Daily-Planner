import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedButton from '../components/AnimatedButton'
import AnimatedCard from '../components/AnimatedCard'
import LoadingSpinner from '../components/LoadingSpinner'
import { getCategoryById } from '../utils/categories'
import { getTasksForWeek, updateTask, createTask } from '../utils/database'
import { slideUp, staggerContainer } from '../utils/animations'

const WeeklyView = () => {
  const navigate = useNavigate()
  const [weekStart, setWeekStart] = useState(getMonday(new Date()))
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [groupedTasks, setGroupedTasks] = useState({})

  // Get Monday of current week
  function getMonday(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    return new Date(d.setDate(diff))
  }

  // Generate array of 7 days starting from weekStart
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart)
    date.setDate(weekStart.getDate() + i)
    return date
  })

  useEffect(() => {
    fetchWeekTasks()
  }, [weekStart])

  const fetchWeekTasks = async () => {
    try {
      setLoading(true)
      const endDate = new Date(weekStart)
      endDate.setDate(weekStart.getDate() + 6)

      const data = await getTasksForWeek(
        weekStart.toISOString().split('T')[0],
        endDate.toISOString().split('T')[0]
      )

      setTasks(data)
      groupTasksByTitle(data)
    } catch (error) {
      console.error('Failed to fetch week tasks:', error)
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }

  const groupTasksByTitle = (tasksList) => {
    const grouped = {}
    
    tasksList.forEach(task => {
      const key = `${task.title}-${task.category}`
      if (!grouped[key]) {
        grouped[key] = {
          title: task.title,
          category: task.category,
          priority: task.priority,
          tasks: {}
        }
      }
      grouped[key].tasks[task.date] = task
    })

    setGroupedTasks(grouped)
  }

  const handleToggleTask = async (date, taskKey, taskData) => {
    const dateStr = date.toISOString().split('T')[0]
    const existingTask = groupedTasks[taskKey]?.tasks[dateStr]

    try {
      if (existingTask) {
        // Toggle existing task status
        const newStatus = existingTask.status === 'done' ? 'todo' : 'done'
        await updateTask(existingTask.id, { status: newStatus })
        
        // Update local state
        setTasks(prev => prev.map(t => 
          t.id === existingTask.id ? { ...t, status: newStatus } : t
        ))
      } else {
        // Create new task for this day
        const newTask = await createTask({
          title: taskData.title,
          category: taskData.category,
          priority: taskData.priority,
          date: dateStr,
          status: 'done'
        })
        
        setTasks(prev => [...prev, newTask])
      }

      // Regroup tasks
      const updatedTasks = await getTasksForWeek(
        weekStart.toISOString().split('T')[0],
        new Date(weekStart.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      )
      groupTasksByTitle(updatedTasks)
    } catch (error) {
      console.error('Failed to toggle task:', error)
      toast.error('Failed to update task')
    }
  }

  const changeWeek = (direction) => {
    const newDate = new Date(weekStart)
    newDate.setDate(weekStart.getDate() + (direction * 7))
    setWeekStart(getMonday(newDate))
  }

  const goToCurrentWeek = () => {
    setWeekStart(getMonday(new Date()))
  }

  const isCurrentWeek = () => {
    const currentMonday = getMonday(new Date())
    return weekStart.toDateString() === currentMonday.toDateString()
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
          <motion.div variants={slideUp} className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#6FEDD6] to-[#B8A4E5] bg-clip-text text-transparent flex items-center gap-3">
                <Calendar className="w-8 h-8 text-[#6FEDD6]" />
                Weekly Grid View
              </h1>
              <p className="text-gray-600 mt-1">Track habits across the week</p>
            </div>

            <AnimatedButton
              onClick={() => navigate('/dashboard')}
              variant="secondary"
              icon={ArrowLeft}
            >
              Back
            </AnimatedButton>
          </motion.div>

          {/* Week Navigator */}
          <AnimatedCard className="mb-6">
            <div className="flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => changeWeek(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-gray-600" />
              </motion.button>

              <div className="flex items-center gap-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  {weekDays[0].toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} - {weekDays[6].toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </h2>
                
                {!isCurrentWeek() && (
                  <AnimatedButton
                    onClick={goToCurrentWeek}
                    variant="secondary"
                    className="text-sm"
                  >
                    Current Week
                  </AnimatedButton>
                )}
              </div>

              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => changeWeek(1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-6 h-6 text-gray-600" />
              </motion.button>
            </div>
          </AnimatedCard>

          {/* Weekly Grid */}
          <AnimatedCard>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200">
                    <th className="text-left p-4 font-semibold text-gray-700 sticky left-0 bg-white z-10 min-w-[200px]">
                      Task
                    </th>
                    {weekDays.map((day, i) => {
                      const isToday = day.toDateString() === new Date().toDateString()
                      return (
                        <th 
                          key={i} 
                          className={`p-4 text-center min-w-[80px] ${
                            isToday ? 'bg-[#6FEDD6]/20' : ''
                          }`}
                        >
                          <div className="flex flex-col items-center">
                            <span className="text-xs text-gray-500 uppercase">
                              {day.toLocaleDateString('en-US', { weekday: 'short' })}
                            </span>
                            <span className={`text-lg font-bold ${
                              isToday ? 'text-[#6FEDD6]' : 'text-gray-700'
                            }`}>
                              {day.getDate()}
                            </span>
                          </div>
                        </th>
                      )
                    })}
                  </tr>
                </thead>
                <tbody>
                  {Object.keys(groupedTasks).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-12 text-gray-500">
                        <p className="text-lg mb-2">No tasks this week</p>
                        <p className="text-sm">Go to daily view to add tasks</p>
                      </td>
                    </tr>
                  ) : (
                    Object.entries(groupedTasks).map(([key, taskGroup]) => {
                      const category = getCategoryById(taskGroup.category)
                      
                      return (
                        <tr key={key} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="p-4 sticky left-0 bg-white z-10">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{category.icon}</span>
                              <div>
                                <div className="font-medium text-gray-800">
                                  {taskGroup.title}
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
                          {weekDays.map((day, i) => {
                            const dateStr = day.toISOString().split('T')[0]
                            const task = taskGroup.tasks[dateStr]
                            const isChecked = task?.status === 'done'
                            const isToday = day.toDateString() === new Date().toDateString()

                            return (
                              <td 
                                key={i} 
                                className={`p-4 text-center ${
                                  isToday ? 'bg-[#6FEDD6]/10' : ''
                                }`}
                              >
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => handleToggleTask(day, key, taskGroup)}
                                  className={`
                                    w-8 h-8 rounded border-2 flex items-center justify-center
                                    transition-all duration-200 mx-auto
                                    ${isChecked
                                      ? 'border-[#A8E6CF]'
                                      : 'border-gray-300 hover:border-[#6FEDD6]'
                                    }
                                  `}
                                  style={{
                                    backgroundColor: isChecked ? category.color : 'white'
                                  }}
                                >
                                  {isChecked && (
                                    <motion.svg
                                      initial={{ scale: 0 }}
                                      animate={{ scale: 1 }}
                                      className="w-5 h-5 text-white"
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </motion.svg>
                                  )}
                                </motion.button>
                              </td>
                            )
                          })}
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Weekly Summary */}
            {Object.keys(groupedTasks).length > 0 && (
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="font-semibold text-gray-700 mb-3">Weekly Summary</h3>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day, i) => {
                    const dateStr = day.toISOString().split('T')[0]
                    const dayTasks = tasks.filter(t => t.date === dateStr)
                    const completed = dayTasks.filter(t => t.status === 'done').length
                    const total = dayTasks.length
                    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

                    return (
                      <div key={i} className="text-center p-3 bg-gray-50 rounded-lg">
                        <div className="text-xs text-gray-500 mb-1">
                          {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className="text-lg font-bold text-gray-800">
                          {completed}/{total}
                        </div>
                        <div className="text-xs text-gray-600">
                          {percentage}%
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </AnimatedCard>
        </motion.div>
      </div>
    </div>
  )
}

export default WeeklyView