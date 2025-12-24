import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, X } from 'lucide-react'
import AnimatedButton from './AnimatedButton'
import CategorySelector from './CategorySelector'

const AddTaskRow = ({ onAdd }) => {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [category, setCategory] = useState('general')

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (title.trim()) {
      onAdd({
        title: title.trim(),
        description: description.trim(),
        priority,
        category,
        status: 'todo'
      })
      
      setTitle('')
      setDescription('')
      setPriority('medium')
      setCategory('general')
      setIsAdding(false)
    }
  }

  const handleCancel = () => {
    setTitle('')
    setDescription('')
    setPriority('medium')
    setCategory('general')
    setIsAdding(false)
  }

  if (!isAdding) {
    return (
      <motion.button
        whileHover={{ scale: 1.02, boxShadow: '0 4px 12px rgba(111, 237, 214, 0.3)' }}
        whileTap={{ scale: 0.98 }}
        onClick={() => setIsAdding(true)}
        className="w-full p-4 border-2 border-dashed border-[#6FEDD6] rounded-lg hover:bg-[#6FEDD6]/5 transition-all group"
      >
        <div className="flex items-center justify-center gap-2 text-[#6FEDD6] font-medium">
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          Add New Task
        </div>
      </motion.button>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-lg border-2 border-[#6FEDD6] p-4 shadow-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Task title *"
          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none transition-colors"
          autoFocus
        />

        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none transition-colors"
        />

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:border-[#6FEDD6] focus:outline-none cursor-pointer"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <CategorySelector 
            value={category} 
            onChange={setCategory}
          />
        </div>

        <div className="flex gap-2">
          <AnimatedButton
            type="submit"
            variant="primary"
            icon={Plus}
            className="flex-1"
          >
            Add Task
          </AnimatedButton>
          
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleCancel}
            className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Cancel
          </motion.button>
        </div>
      </form>
    </motion.div>
  )
}

export default AddTaskRow