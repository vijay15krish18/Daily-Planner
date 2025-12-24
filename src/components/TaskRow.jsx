import { useState } from 'react'
import { motion } from 'framer-motion'
import { Trash2, GripVertical, Edit2, Check } from 'lucide-react'
import CategoryBadge from './CategoryBadge'
import CategorySelector from './CategorySelector'
import { slideUp } from '../utils/animations'

const TaskRow = ({ task, onUpdate, onDelete, onStatusChange }) => {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [category, setCategory] = useState(task.category || 'general')

  const statusColors = {
    todo: 'bg-gray-100 text-gray-700 border-gray-300',
    in_progress: 'bg-blue-100 text-blue-700 border-blue-300',
    done: 'bg-[#A8E6CF] text-green-800 border-green-300',
    skipped: 'bg-[#FFD3B6] text-orange-700 border-orange-300'
  }

  const priorityColors = {
    low: 'bg-gray-100 text-gray-600',
    medium: 'bg-yellow-100 text-yellow-700',
    high: 'bg-red-100 text-red-700'
  }

  const handleSave = () => {
    if (title.trim()) {
      onUpdate(task.id, { title, description, category })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setTitle(task.title)
    setDescription(task.description || '')
    setCategory(task.category || 'general')
    setIsEditing(false)
  }

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      onDelete(task.id)
    }
  }

  return (
    <motion.div
      variants={slideUp}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white rounded-lg border border-gray-200 p-4 mb-3 transition-all"
    >
      <div className="flex items-start gap-3">
        {/* Drag Handle */}
        <div className="mt-1 cursor-grab active:cursor-grabbing">
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>

        {/* Checkbox */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
          className={`
            mt-1 w-5 h-5 rounded border-2 flex items-center justify-center
            transition-all duration-200
            ${task.status === 'done' 
              ? 'bg-[#A8E6CF] border-[#A8E6CF]' 
              : 'border-gray-300 hover:border-[#6FEDD6]'
            }
          `}
        >
          {task.status === 'done' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            >
              <Check className="w-4 h-4 text-white" />
            </motion.div>
          )}
        </motion.button>

        {/* Task Content */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-1.5 border-2 border-[#6FEDD6] rounded-lg focus:outline-none"
                placeholder="Task title"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                  if (e.key === 'Escape') handleCancel()
                }}
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:border-[#6FEDD6]"
                placeholder="Description (optional)"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                  if (e.key === 'Escape') handleCancel()
                }}
              />
              
              <CategorySelector 
                value={category} 
                onChange={setCategory}
                showLabel={false}
              />
              
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className="px-3 py-1 bg-[#A8E6CF] text-gray-800 rounded-lg hover:bg-[#92d9ba] transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-1 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h3 className={`font-medium ${task.status === 'done' ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-sm text-gray-500 mt-1">{task.description}</p>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-1">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setIsEditing(true)}
                    className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                    title="Edit task"
                  >
                    <Edit2 className="w-4 h-4 text-gray-600" />
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleDelete}
                    className="p-1.5 hover:bg-red-50 rounded transition-colors"
                    title="Delete task"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </motion.button>
                </div>
              </div>

              {/* Category, Status & Priority */}
              <div className="flex flex-wrap gap-2 mt-3">
                <CategoryBadge categoryId={task.category || 'general'} />
                
                <select
                  value={task.status}
                  onChange={(e) => onStatusChange(task.id, e.target.value)}
                  className={`px-3 py-1 text-xs font-medium rounded-full border ${statusColors[task.status]} cursor-pointer focus:outline-none`}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                  <option value="skipped">Skipped</option>
                </select>

                <select
                  value={task.priority}
                  onChange={(e) => onUpdate(task.id, { priority: e.target.value })}
                  className={`px-3 py-1 text-xs font-medium rounded-full ${priorityColors[task.priority]} cursor-pointer focus:outline-none`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}

export default TaskRow