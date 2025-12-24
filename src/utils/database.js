import { supabase } from '../config/supabase'

// ==================== TASKS ====================

// Get all tasks for a specific date
export const getTasksByDate = async (date) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('date', date)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

// Get tasks for current week
export const getTasksForWeek = async (startDate, endDate) => {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })

  if (error) throw error
  return data
}

// Create a new task
export const createTask = async (taskData) => {
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data, error } = await supabase
    .from('tasks')
    .insert([
      {
        ...taskData,
        user_id: user.id
      }
    ])
    .select()
    .single()

  if (error) throw error
  return data
}

// Update a task
export const updateTask = async (taskId, updates) => {
  const { data, error } = await supabase
    .from('tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .single()

  if (error) throw error
  return data
}

// Delete a task
// Delete a task
export const deleteTask = async (taskId) => {
  const { error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', taskId)

  if (error) {
    console.error('Delete error:', error)
    throw error
  }
  
  console.log('Task deleted successfully:', taskId)
  return true
}

// Update task status
export const updateTaskStatus = async (taskId, status) => {
  return updateTask(taskId, { status })
}

// ==================== TASK HISTORY ====================

// Get performance data for a date range
export const getTaskHistory = async (startDate, endDate) => {
  const { data, error } = await supabase
    .from('task_history')
    .select('*')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: true })

  if (error) throw error
  return data
}

// Get today's performance
export const getTodayPerformance = async () => {
  const today = new Date().toISOString().split('T')[0]
  
  const { data, error } = await supabase
    .from('task_history')
    .select('*')
    .eq('date', today)
    .single()

  if (error && error.code !== 'PGRST116') throw error
  return data || { total_tasks: 0, completed_tasks: 0, skipped_tasks: 0 }
}

// Calculate current streak
export const getCurrentStreak = async () => {
  const { data: { user } } = await supabase.auth.getUser()
  
  const { data, error } = await supabase
    .from('task_history')
    .select('date, completed_tasks')
    .eq('user_id', user.id)
    .order('date', { ascending: false })
    .limit(30)

  if (error) throw error

  let streak = 0
  const today = new Date()
  
  for (let i = 0; i < data.length; i++) {
    const historyDate = new Date(data[i].date)
    const daysDiff = Math.floor((today - historyDate) / (1000 * 60 * 60 * 24))
    
    if (daysDiff === i && data[i].completed_tasks > 0) {
      streak++
    } else {
      break
    }
  }

  return streak
}