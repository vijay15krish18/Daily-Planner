import { useState, useEffect, useRef } from 'react'
import { 
  getTasksByDate, 
  createTask, 
  updateTask, 
  deleteTask
} from '../utils/database'
import { supabase } from '../config/supabase'
import toast from 'react-hot-toast'

export const useTasks = (date) => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const pendingOperations = useRef(new Set())

  // Fetch tasks when date changes
  useEffect(() => {
    fetchTasks()
  }, [date])

  // Set up real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('tasks-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'tasks',
          filter: `date=eq.${date}`
        },
        (payload) => {
          console.log('Real-time update:', payload)
          
          if (payload.eventType === 'INSERT') {
            // Check if this is a pending operation we already handled
            if (pendingOperations.current.has(payload.new.id)) {
              console.log('Skipping duplicate INSERT from real-time')
              pendingOperations.current.delete(payload.new.id)
              return
            }
            
            setTasks(prev => {
              // Double-check task doesn't exist
              const exists = prev.some(t => t.id === payload.new.id)
              if (exists) {
                console.log('Task already exists, skipping')
                return prev
              }
              return [...prev, payload.new]
            })
          } 
          else if (payload.eventType === 'UPDATE') {
            setTasks(prev => prev.map(task => 
              task.id === payload.new.id ? payload.new : task
            ))
          } 
          else if (payload.eventType === 'DELETE') {
            setTasks(prev => prev.filter(task => task.id !== payload.old.id))
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [date])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const data = await getTasksByDate(date)
      setTasks(data || [])
    } catch (error) {
      toast.error('Failed to load tasks')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const addTask = async (taskData) => {
    try {
      const newTask = await createTask({ ...taskData, date })
      
      // Mark this task ID as pending so real-time doesn't duplicate it
      pendingOperations.current.add(newTask.id)
      
      // Add to UI immediately
      setTasks(prev => {
        // Make sure it doesn't already exist
        const exists = prev.some(t => t.id === newTask.id)
        if (exists) return prev
        return [...prev, newTask]
      })
      
      toast.success('Task added! ✨')
      
      // Clear pending after a short delay
      setTimeout(() => {
        pendingOperations.current.delete(newTask.id)
      }, 2000)
      
      return newTask
    } catch (error) {
      toast.error('Failed to add task')
      console.error(error)
      throw error
    }
  }

  const editTask = async (taskId, updates) => {
    try {
      // Optimistically update UI
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ))
      
      await updateTask(taskId, updates)
      toast.success('Task updated!')
    } catch (error) {
      toast.error('Failed to update task')
      console.error(error)
      // Revert on error
      fetchTasks()
      throw error
    }
  }

  const removeTask = async (taskId) => {
    try {
      // Store the task in case we need to revert
      const taskToDelete = tasks.find(t => t.id === taskId)
      
      // Optimistically remove from UI
      setTasks(prev => prev.filter(task => task.id !== taskId))
      
      // Delete from database
      await deleteTask(taskId)
      
      toast.success('Task deleted')
    } catch (error) {
      toast.error('Failed to delete task')
      console.error(error)
      // Revert on error - add the task back
      if (taskToDelete) {
        setTasks(prev => [...prev, taskToDelete])
      }
      throw error
    }
  }

  const changeStatus = async (taskId, status) => {
    try {
      // Optimistically update UI
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, status } : task
      ))
      
      await updateTask(taskId, { status })
      
      if (status === 'done') {
        toast.success('Task completed! 🎉', {
          icon: '✓',
          style: { background: '#A8E6CF' }
        })
      } else if (status === 'skipped') {
        toast('Task skipped', {
          icon: '⏭',
          style: { background: '#FFD3B6' }
        })
      }
    } catch (error) {
      toast.error('Failed to update status')
      console.error(error)
      // Revert on error
      fetchTasks()
      throw error
    }
  }

  return {
    tasks,
    loading,
    addTask,
    editTask,
    removeTask,
    changeStatus,
    refreshTasks: fetchTasks
  }
}