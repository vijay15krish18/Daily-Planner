import { useState, useEffect } from 'react'
import { supabase } from '../config/supabase'

export const usePerformance = () => {
  const [todayStats, setTodayStats] = useState({
    total_tasks: 0,
    completed_tasks: 0,
    skipped_tasks: 0
  })
  const [weekData, setWeekData] = useState([])
  const [monthData, setMonthData] = useState([])
  const [streak, setStreak] = useState(0)
  const [weeklyStreaks, setWeeklyStreaks] = useState(0)
  const [categoryStats, setCategoryStats] = useState([])
  const [habitCompletion, setHabitCompletion] = useState([])
  const [goalType, setGoalType] = useState('week')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPerformanceData()
  }, [])

  const fetchPerformanceData = async () => {
    try {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()

      // Get user preferences
      const { data: prefs } = await supabase
        .from('user_preferences')
        .select('goal_type')
        .eq('user_id', user.id)
        .single()

      setGoalType(prefs?.goal_type || 'week')

      // Get active habits (these are the goals)
      const { data: habits } = await supabase
        .from('habit_templates')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true)

      // Get today's actual tasks
      const today = new Date().toISOString().split('T')[0]
      const { data: todayTasks } = await supabase
        .from('tasks')
        .select('title, status')
        .eq('user_id', user.id)
        .eq('date', today)

      console.log('📊 Performance Stats:')
      console.log('Active Habits:', habits?.length || 0)
      console.log('Today Tasks:', todayTasks?.length || 0)
      console.log('Completed:', todayTasks?.filter(t => t.status === 'done').length || 0)

      // Calculate stats based on habit goals vs completion
      const totalHabits = habits?.length || 0
      const completedCount = todayTasks?.filter(t => t.status === 'done').length || 0
      const skippedCount = todayTasks?.filter(t => t.status === 'skipped').length || 0

      const todayTaskStats = {
        total_tasks: totalHabits, // Total active habits
        completed_tasks: completedCount, // How many completed
        skipped_tasks: skippedCount // How many skipped
      }

      console.log('Final Stats:', todayTaskStats)
      setTodayStats(todayTaskStats)

      // Get last 7 days
      await getWeekData(user.id)

      // Get last 30 days
      await getMonthData(user.id)

      // Calculate streaks
      await calculateStreaks(user.id, prefs?.goal_type || 'week')

      // Get category breakdown
      await getCategoryBreakdown(user.id)

      // Get habit completion rates
      await getHabitCompletion(user.id, prefs?.goal_type || 'week')

    } catch (error) {
      console.error('Failed to fetch performance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getWeekData = async (userId) => {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 6)

    const { data: tasks } = await supabase
      .from('tasks')
      .select('date, status')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])

    const formattedWeekData = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const dayTasks = tasks?.filter(t => t.date === dateStr) || []
      
      formattedWeekData.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        completed: dayTasks.filter(t => t.status === 'done').length,
        total: dayTasks.length,
        skipped: dayTasks.filter(t => t.status === 'skipped').length
      })
    }
    setWeekData(formattedWeekData)
  }

  const getMonthData = async (userId) => {
    const endDate = new Date()
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - 29)

    const { data: tasks } = await supabase
      .from('tasks')
      .select('date, status')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString().split('T')[0])
      .lte('date', endDate.toISOString().split('T')[0])

    const formattedMonthData = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const dayTasks = tasks?.filter(t => t.date === dateStr) || []
      
      formattedMonthData.push({
        date: dateStr,
        day: date.getDate(),
        completed: dayTasks.filter(t => t.status === 'done').length,
        total: dayTasks.length
      })
    }
    setMonthData(formattedMonthData)
  }

  const calculateStreaks = async (userId, type) => {
    try {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 90)
      
      const { data: tasks } = await supabase
        .from('tasks')
        .select('date, status')
        .eq('user_id', userId)
        .gte('date', startDate.toISOString().split('T')[0])
        .order('date', { ascending: false })

      if (!tasks || tasks.length === 0) {
        setStreak(0)
        setWeeklyStreaks(0)
        return
      }

      // Calculate daily streak
      let dailyStreak = 0
      const today = new Date().toISOString().split('T')[0]
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      const yesterdayStr = yesterday.toISOString().split('T')[0]

      const tasksByDate = {}
      tasks.forEach(task => {
        if (!tasksByDate[task.date]) tasksByDate[task.date] = []
        tasksByDate[task.date].push(task)
      })

      const hasCompletedToday = tasksByDate[today]?.some(t => t.status === 'done')
      const hasCompletedYesterday = tasksByDate[yesterdayStr]?.some(t => t.status === 'done')

      if (hasCompletedToday || hasCompletedYesterday) {
        const startFrom = hasCompletedToday ? today : yesterdayStr
        const checkDate = new Date(startFrom)

        while (true) {
          const dateStr = checkDate.toISOString().split('T')[0]
          const hasCompleted = tasksByDate[dateStr]?.some(t => t.status === 'done')
          
          if (hasCompleted) {
            dailyStreak++
            checkDate.setDate(checkDate.getDate() - 1)
          } else {
            break
          }
        }
      }

      setStreak(dailyStreak)

      // Calculate weekly streaks for monthly view
      if (type === 'month') {
        let weeklyStreak = 0
        const currentWeekStart = new Date()
        currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay())

        for (let week = 0; week < 12; week++) {
          const weekStart = new Date(currentWeekStart)
          weekStart.setDate(weekStart.getDate() - (week * 7))
          
          let hasCompletedInWeek = false
          for (let d = 0; d < 7; d++) {
            const checkDate = new Date(weekStart)
            checkDate.setDate(checkDate.getDate() + d)
            const dateStr = checkDate.toISOString().split('T')[0]
            
            if (tasksByDate[dateStr]?.some(t => t.status === 'done')) {
              hasCompletedInWeek = true
              break
            }
          }

          if (hasCompletedInWeek) {
            weeklyStreak++
          } else if (week > 0) {
            break
          }
        }

        setWeeklyStreaks(weeklyStreak)
      }

    } catch (error) {
      console.error('Error calculating streaks:', error)
    }
  }

  const getCategoryBreakdown = async (userId) => {
    try {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - 29)
      
      const { data: tasks } = await supabase
        .from('tasks')
        .select('category, status')
        .eq('user_id', userId)
        .gte('date', startDate.toISOString().split('T')[0])

      if (!tasks) return

      const categoryMap = {}
      tasks.forEach(task => {
        const cat = task.category || 'general'
        if (!categoryMap[cat]) {
          categoryMap[cat] = { total: 0, completed: 0 }
        }
        categoryMap[cat].total++
        if (task.status === 'done') {
          categoryMap[cat].completed++
        }
      })

      const stats = Object.entries(categoryMap).map(([category, data]) => ({
        category,
        total: data.total,
        completed: data.completed,
        percentage: Math.round((data.completed / data.total) * 100)
      })).sort((a, b) => b.percentage - a.percentage)

      setCategoryStats(stats)

    } catch (error) {
      console.error('Error getting category breakdown:', error)
    }
  }

  const getHabitCompletion = async (userId, type) => {
    try {
      const daysToCheck = type === 'week' ? 7 : 30
      const endDate = new Date()
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - (daysToCheck - 1))

      // Get habit templates
      const { data: habits } = await supabase
        .from('habit_templates')
        .select('*')
        .eq('user_id', userId)
        .eq('is_active', true)

      if (!habits || habits.length === 0) {
        setHabitCompletion([])
        return
      }

      // Get tasks for this period
      const { data: tasks } = await supabase
        .from('tasks')
        .select('title, status, date')
        .eq('user_id', userId)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0])

      const habitStats = habits.map(habit => {
        const habitTasks = tasks?.filter(t => t.title === habit.title) || []
        const completed = habitTasks.filter(t => t.status === 'done').length
        const percentage = Math.round((completed / habit.goal) * 100)

        return {
          title: habit.title,
          category: habit.category,
          completed,
          goal: habit.goal,
          percentage: Math.min(percentage, 100)
        }
      }).sort((a, b) => b.percentage - a.percentage)

      setHabitCompletion(habitStats)

    } catch (error) {
      console.error('Error getting habit completion:', error)
    }
  }

  const completionRate = todayStats.total_tasks > 0
    ? Math.round((todayStats.completed_tasks / todayStats.total_tasks) * 100)
    : 0

  return {
    todayStats,
    weekData,
    monthData,
    streak,
    weeklyStreaks,
    categoryStats,
    habitCompletion,
    completionRate,
    goalType,
    loading,
    refresh: fetchPerformanceData
  }
}