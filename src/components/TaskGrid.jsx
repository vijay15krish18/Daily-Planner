import { motion, AnimatePresence } from 'framer-motion'
import { Calendar } from 'lucide-react'
import TaskRow from './TaskRow'
import AddTaskRow from './AddTaskRow'
import LoadingSpinner, { SkeletonLoader } from './LoadingSpinner'
import { staggerContainer } from '../utils/animations'

const TaskGrid = ({ 
  tasks, 
  loading, 
  onAdd, 
  onUpdate, 
  onDelete, 
  onStatusChange, 
  selectedDate,
  selectedCategory 
}) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  // Filter tasks by category if selected
  const filteredTasks = selectedCategory 
    ? tasks.filter(task => task.category === selectedCategory)
    : tasks

  const getTaskStats = () => {
    const total = filteredTasks.length
    const completed = filteredTasks.filter(t => t.status === 'done').length
    const inProgress = filteredTasks.filter(t => t.status === 'in_progress').length
    const skipped = filteredTasks.filter(t => t.status === 'skipped').length
    
    return { total, completed, inProgress, skipped }
  }

  const stats = getTaskStats()

  if (loading) {
    return (
      <div className="space-y-3">
        <SkeletonLoader height="h-20" />
        <SkeletonLoader height="h-20" />
        <SkeletonLoader height="h-20" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Date Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-6 h-6 text-[#6FEDD6]" />
          <h2 className="text-2xl font-bold text-gray-800">
            {formatDate(selectedDate)}
          </h2>
        </div>

        {/* Stats */}
        {stats.total > 0 && (
          <div className="flex gap-3 text-sm">
            <div className="px-3 py-1.5 bg-gray-100 rounded-full">
              <span className="font-semibold">{stats.total}</span> Total
            </div>
            {stats.completed > 0 && (
              <div className="px-3 py-1.5 bg-[#A8E6CF] rounded-full">
                <span className="font-semibold">{stats.completed}</span> Done
              </div>
            )}
            {stats.inProgress > 0 && (
              <div className="px-3 py-1.5 bg-blue-100 rounded-full">
                <span className="font-semibold">{stats.inProgress}</span> In Progress
              </div>
            )}
          </div>
        )}
      </div>

      {/* Task List */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence mode="popLayout">
          {filteredTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onUpdate={onUpdate}
              onDelete={onDelete}
              onStatusChange={onStatusChange}
            />
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {filteredTasks.length === 0 && tasks.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-gray-500"
          >
            <p className="text-lg mb-2">No tasks in this category</p>
            <p className="text-sm">Try selecting a different category</p>
          </motion.div>
        )}

        {filteredTasks.length === 0 && tasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-gray-500"
          >
            <p className="text-lg mb-2">No tasks yet</p>
            <p className="text-sm">Click below to add your first task!</p>
          </motion.div>
        )}

        {/* Add Task Button */}
        <AddTaskRow onAdd={onAdd} />
      </motion.div>
    </div>
  )
}

export default TaskGrid