import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Calendar, CalendarDays, Plus, X, ArrowRight, Check } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import AnimatedCard from '../components/AnimatedCard'
import AnimatedButton from '../components/AnimatedButton'
import CategorySelector from '../components/CategorySelector'
import { supabase } from '../config/supabase'
import { slideUp, scaleIn } from '../utils/animations'

const Onboarding = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [goalType, setGoalType] = useState(null) // 'week' or 'month'
  const [habits, setHabits] = useState([])
  const [newHabit, setNewHabit] = useState({
    title: '',
    category: 'general',
    goal: 7 // default goal for week
  })
  const [isAddingHabit, setIsAddingHabit] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleGoalTypeSelect = (type) => {
    setGoalType(type)
    setNewHabit(prev => ({
      ...prev,
      goal: type === 'week' ? 7 : 20 // default weekly: 7/7, monthly: 20/30
    }))
    setStep(2)
  }

  const handleAddHabit = () => {
    if (!newHabit.title.trim()) {
      toast.error('Please enter a habit name')
      return
    }

    setHabits([...habits, { ...newHabit, id: Date.now() }])
    setNewHabit({
      title: '',
      category: 'general',
      goal: goalType === 'week' ? 7 : 20
    })
    setIsAddingHabit(false)
    toast.success('Habit added!')
  }

  const handleRemoveHabit = (id) => {
    setHabits(habits.filter(h => h.id !== id))
  }

  const handleFinish = async () => {
    if (habits.length === 0) {
      toast.error('Please add at least one habit')
      return
    }

    setSaving(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      // Save user preferences
      const { error: prefError } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          goal_type: goalType,
          onboarding_completed: true
        })

      if (prefError) throw prefError

      // Save habits as templates
      const habitTemplates = habits.map(habit => ({
        user_id: user.id,
        title: habit.title,
        category: habit.category,
        goal: habit.goal,
        is_active: true
      }))

      const { error: habitsError } = await supabase
        .from('habit_templates')
        .insert(habitTemplates)

      if (habitsError) throw habitsError

      toast.success('Setup complete! 🎉')
      navigate('/dashboard')
    } catch (error) {
      console.error('Error saving onboarding:', error)
      toast.error('Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#6FEDD6]/20 via-[#FAFBFC] to-[#B8A4E5]/20 flex items-center justify-center p-4">
      <div className="max-w-3xl w-full">
        {/* Step 1: Choose Goal Type */}
        {step === 1 && (
          <motion.div
            variants={slideUp}
            initial="hidden"
            animate="visible"
          >
            <AnimatedCard className="text-center">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#6FEDD6] to-[#B8A4E5] rounded-full mb-6"
              >
                <Calendar className="w-10 h-10 text-white" />
              </motion.div>

              <h1 className="text-3xl font-bold mb-3">Welcome to Daily Planner! 🎉</h1>
              <p className="text-gray-600 mb-8">
                Choose your goal tracking preference
              </p>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Week Goals */}
                <motion.button
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleGoalTypeSelect('week')}
                  className="p-6 bg-gradient-to-br from-[#6FEDD6]/20 to-[#6FEDD6]/5 border-2 border-[#6FEDD6] rounded-2xl hover:shadow-lg transition-all text-left"
                >
                  <CalendarDays className="w-12 h-12 text-[#6FEDD6] mb-4" />
                  <h3 className="text-xl font-bold mb-2">Weekly Goals</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Track habits across 7 days. Perfect for building daily routines.
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>✓ 7-day grid view</li>
                    <li>✓ Weekly streaks</li>
                    <li>✓ Quick daily check-ins</li>
                  </ul>
                </motion.button>

                {/* Month Goals */}
                <motion.button
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleGoalTypeSelect('month')}
                  className="p-6 bg-gradient-to-br from-[#B8A4E5]/20 to-[#B8A4E5]/5 border-2 border-[#B8A4E5] rounded-2xl hover:shadow-lg transition-all text-left"
                >
                  <Calendar className="w-12 h-12 text-[#B8A4E5] mb-4" />
                  <h3 className="text-xl font-bold mb-2">Monthly Goals</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Track habits across 30 days. Great for long-term goals.
                  </p>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>✓ 30-day calendar view</li>
                    <li>✓ Monthly tracking</li>
                    <li>✓ Long-term streaks</li>
                  </ul>
                </motion.button>
              </div>
            </AnimatedCard>
          </motion.div>
        )}

        {/* Step 2: Add Habits */}
        {step === 2 && (
          <motion.div
            variants={slideUp}
            initial="hidden"
            animate="visible"
          >
            <AnimatedCard>
              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-2">
                  Set Up Your {goalType === 'week' ? 'Weekly' : 'Monthly'} Habits
                </h2>
                <p className="text-gray-600">
                  Add the habits you want to track. You can always edit these later.
                </p>
              </div>

              {/* Habits List */}
              <div className="space-y-3 mb-6">
                <AnimatePresence>
                  {habits.map((habit) => (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">{habit.title}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs px-2 py-1 bg-white rounded-full text-gray-600">
                            {habit.category}
                          </span>
                          <span className="text-xs text-gray-500">
                            Goal: {habit.goal} times per {goalType}
                          </span>
                        </div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleRemoveHabit(habit.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <X className="w-5 h-5 text-red-500" />
                      </motion.button>
                    </motion.div>
                  ))}
                </AnimatePresence>

                {habits.length === 0 && !isAddingHabit && (
                  <div className="text-center py-8 text-gray-400">
                    No habits yet. Click below to add your first one!
                  </div>
                )}
              </div>

              {/* Add Habit Form */}
              <AnimatePresence>
                {isAddingHabit ? (
                  <motion.div
                    variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="p-4 bg-[#6FEDD6]/10 rounded-lg border-2 border-[#6FEDD6] space-y-3"
                  >
                    <input
                      type="text"
                      value={newHabit.title}
                      onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                      placeholder="Habit name (e.g., Morning workout, Read 10 pages)"
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none"
                      autoFocus
                    />

                    <CategorySelector
                      value={newHabit.category}
                      onChange={(category) => setNewHabit({ ...newHabit, category })}
                    />

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-1 block">
                        Goal (times per {goalType})
                      </label>
                      <input
                        type="number"
                        value={newHabit.goal}
                        onChange={(e) => setNewHabit({ ...newHabit, goal: parseInt(e.target.value) || 0 })}
                        min="1"
                        max={goalType === 'week' ? 7 : 30}
                        className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none"
                      />
                    </div>

                    <div className="flex gap-2">
                      <AnimatedButton
                        onClick={handleAddHabit}
                        variant="primary"
                        icon={Check}
                        className="flex-1"
                      >
                        Add Habit
                      </AnimatedButton>
                      <AnimatedButton
                        onClick={() => setIsAddingHabit(false)}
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
                    onClick={() => setIsAddingHabit(true)}
                    className="w-full p-4 border-2 border-dashed border-[#6FEDD6] rounded-lg hover:bg-[#6FEDD6]/5 transition-all"
                  >
                    <div className="flex items-center justify-center gap-2 text-[#6FEDD6] font-medium">
                      <Plus className="w-5 h-5" />
                      Add New Habit
                    </div>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-6">
                <AnimatedButton
                  onClick={() => setStep(1)}
                  variant="secondary"
                  className="flex-1"
                >
                  Back
                </AnimatedButton>
                <AnimatedButton
                  onClick={handleFinish}
                  variant="primary"
                  icon={ArrowRight}
                  className="flex-1"
                  isLoading={saving}
                  disabled={habits.length === 0}
                >
                  Finish Setup
                </AnimatedButton>
              </div>
            </AnimatedCard>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default Onboarding