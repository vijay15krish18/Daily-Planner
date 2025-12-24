import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Plus, Trash2, Edit2, Save, X, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import CategorySelector from '../components/CategorySelector'
import LoadingSpinner from '../components/LoadingSpinner'
import { getCategoryById } from '../utils/categories'
import { supabase } from '../config/supabase'
import { slideUp, staggerContainer, scaleIn } from '../utils/animations'

const ManageHabits = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [habits, setHabits] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const [goalType, setGoalType] = useState('week')
  const [editForm, setEditForm] = useState({
    title: '',
    category: 'general',
    goal: 7
  })

  useEffect(() => {
    loadHabits()
  }, [])

  const loadHabits = async () => {
    try {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()

      // Get goal type
      const { data: prefs } = await supabase
        .from('user_preferences')
        .select('goal_type')
        .eq('user_id', user.id)
        .single()

      setGoalType(prefs?.goal_type || 'week')

      // Get habits
      const { data } = await supabase
        .from('habit_templates')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true })

      setHabits(data || [])
    } catch (error) {
      console.error('Error loading habits:', error)
      toast.error('Failed to load habits')
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async () => {
    if (!editForm.title.trim()) {
      toast.error('Please enter a habit name')
      return
    }

    try {
      const { data: { user } } = await supabase.auth.getUser()

      const { data, error } = await supabase
        .from('habit_templates')
        .insert({
          user_id: user.id,
          title: editForm.title,
          category: editForm.category,
          goal: editForm.goal,
          is_active: true
        })
        .select()
        .single()

      if (error) throw error

      setHabits([...habits, data])
      setEditForm({ title: '', category: 'general', goal: goalType === 'week' ? 7 : 20 })
      setIsAdding(false)
      toast.success('Habit added!')
    } catch (error) {
      console.error('Error adding habit:', error)
      toast.error('Failed to add habit')
    }
  }

  const handleEdit = (habit) => {
    setEditingId(habit.id)
    setEditForm({
      title: habit.title,
      category: habit.category,
      goal: habit.goal
    })
  }

  const handleSave = async (habitId) => {
    if (!editForm.title.trim()) {
      toast.error('Please enter a habit name')
      return
    }

    try {
      const { error } = await supabase
        .from('habit_templates')
        .update({
          title: editForm.title,
          category: editForm.category,
          goal: editForm.goal
        })
        .eq('id', habitId)

      if (error) throw error

      setHabits(habits.map(h => 
        h.id === habitId 
          ? { ...h, title: editForm.title, category: editForm.category, goal: editForm.goal }
          : h
      ))
      setEditingId(null)
      toast.success('Habit updated!')
    } catch (error) {
      console.error('Error updating habit:', error)
      toast.error('Failed to update habit')
    }
  }

  const handleDelete = async (habitId) => {
    if (!window.confirm('Delete this habit? All associated data will be removed.')) {
      return
    }

    try {
      const { error } = await supabase
        .from('habit_templates')
        .delete()
        .eq('id', habitId)

      if (error) throw error

      setHabits(habits.filter(h => h.id !== habitId))
      toast.success('Habit deleted')
    } catch (error) {
      console.error('Error deleting habit:', error)
      toast.error('Failed to delete habit')
    }
  }

  const handleToggleActive = async (habitId, currentStatus) => {
    try {
      const { error } = await supabase
        .from('habit_templates')
        .update({ is_active: !currentStatus })
        .eq('id', habitId)

      if (error) throw error

      setHabits(habits.map(h => 
        h.id === habitId ? { ...h, is_active: !currentStatus } : h
      ))
      toast.success(currentStatus ? 'Habit paused' : 'Habit activated')
    } catch (error) {
      console.error('Error toggling habit:', error)
      toast.error('Failed to update habit')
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
      <div className="max-w-4xl mx-auto">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
        >
          {/* Header */}
          <motion.div variants={slideUp} className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#6FEDD6] to-[#B8A4E5] bg-clip-text text-transparent">
                Manage Habits
              </h1>
              <p className="text-gray-600 mt-1">
                {goalType === 'week' ? 'Weekly' : 'Monthly'} Goal Tracking
              </p>
            </div>

            <AnimatedButton
              onClick={() => navigate('/dashboard')}
              variant="secondary"
              icon={ArrowLeft}
            >
              Back
            </AnimatedButton>
          </motion.div>

          {/* Habits List */}
          <AnimatedCard className="mb-6">
            <div className="space-y-3">
              <AnimatePresence>
                {habits.map((habit) => {
                  const category = getCategoryById(habit.category)
                  const isEditing = editingId === habit.id

                  return (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        habit.is_active 
                          ? 'bg-white border-gray-200' 
                          : 'bg-gray-50 border-gray-300 opacity-60'
                      }`}
                    >
                      {isEditing ? (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editForm.title}
                            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                            className="w-full px-3 py-2 border-2 border-[#6FEDD6] rounded-lg focus:outline-none"
                            placeholder="Habit name"
                          />

                          <div className="grid md:grid-cols-2 gap-3">
                            <CategorySelector
                              value={editForm.category}
                              onChange={(cat) => setEditForm({ ...editForm, category: cat })}
                            />

                            <div>
                              <label className="text-sm font-medium text-gray-700 mb-1 block">
                                Goal (times per {goalType})
                              </label>
                              <input
                                type="number"
                                value={editForm.goal}
                                onChange={(e) => setEditForm({ ...editForm, goal: parseInt(e.target.value) || 0 })}
                                min="1"
                                max={goalType === 'week' ? 7 : 31}
                                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none"
                              />
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => handleSave(habit.id)}
                              className="flex-1 px-4 py-2 bg-[#A8E6CF] text-gray-800 rounded-lg hover:bg-[#92d9ba] transition-colors flex items-center justify-center gap-2"
                            >
                              <Save className="w-4 h-4" />
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <span className="text-2xl">{category.icon}</span>
                            <div className="flex-1">
                              <h3 className="font-medium text-gray-800">{habit.title}</h3>
                              <div className="flex items-center gap-2 mt-1">
                                <span 
                                  className="text-xs px-2 py-1 rounded-full"
                                  style={{
                                    backgroundColor: category.bgColor,
                                    color: category.color
                                  }}
                                >
                                  {category.label}
                                </span>
                                <span className="text-xs text-gray-500">
                                  Goal: {habit.goal} times per {goalType}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Active/Inactive Toggle */}
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleToggleActive(habit.id, habit.is_active)}
                              className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                                habit.is_active
                                  ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                              }`}
                            >
                              {habit.is_active ? 'Active' : 'Paused'}
                            </motion.button>

                            {/* Edit Button */}
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleEdit(habit)}
                              className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4 text-blue-600" />
                            </motion.button>

                            {/* Delete Button */}
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDelete(habit.id)}
                              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </motion.button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )
                })}
              </AnimatePresence>

              {habits.length === 0 && !isAdding && (
                <div className="text-center py-12 text-gray-400">
                  No habits yet. Add your first one below!
                </div>
              )}
            </div>

            {/* Add New Habit */}
            <div className="mt-4 pt-4 border-t border-gray-200">
              <AnimatePresence>
                {isAdding ? (
                  <motion.div
                    variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="p-4 bg-[#6FEDD6]/10 rounded-lg border-2 border-[#6FEDD6] space-y-3"
                  >
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      placeholder="New habit name"
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none"
                      autoFocus
                    />

                    <div className="grid md:grid-cols-2 gap-3">
                      <CategorySelector
                        value={editForm.category}
                        onChange={(cat) => setEditForm({ ...editForm, category: cat })}
                      />

                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-1 block">
                          Goal (times per {goalType})
                        </label>
                        <input
                          type="number"
                          value={editForm.goal}
                          onChange={(e) => setEditForm({ ...editForm, goal: parseInt(e.target.value) || 0 })}
                          min="1"
                          max={goalType === 'week' ? 7 : 31}
                          className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <AnimatedButton
                        onClick={handleAdd}
                        variant="primary"
                        icon={Check}
                        className="flex-1"
                      >
                        Add Habit
                      </AnimatedButton>
                      <AnimatedButton
                        onClick={() => {
                          setIsAdding(false)
                          setEditForm({ title: '', category: 'general', goal: goalType === 'week' ? 7 : 20 })
                        }}
                        variant="secondary"
                        icon={X}
                      >
                        Cancel
                      </AnimatedButton>
                    </div>
                  </motion.div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsAdding(true)}
                    className="w-full p-4 border-2 border-dashed border-[#6FEDD6] rounded-lg hover:bg-[#6FEDD6]/5 transition-all"
                  >
                    <div className="flex items-center justify-center gap-2 text-[#6FEDD6] font-medium">
                      <Plus className="w-5 h-5" />
                      Add New Habit
                    </div>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </AnimatedCard>
        </motion.div>
      </div>
    </div>
  )
}

export default ManageHabits