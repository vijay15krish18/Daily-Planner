import { motion } from 'framer-motion'
import { CATEGORIES } from '../utils/categories'

const CategorySelector = ({ value, onChange, showLabel = true }) => {
  const selectedCategory = CATEGORIES.find(cat => cat.id === value) || CATEGORIES[CATEGORIES.length - 1]

  return (
    <div className="space-y-2">
      {showLabel && (
        <label className="text-sm font-medium text-gray-700">Category</label>
      )}
      
      <div className="relative">
        <select
          value={value || 'general'}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 pr-10 border-2 border-gray-200 rounded-lg focus:border-[#6FEDD6] focus:outline-none cursor-pointer appearance-none"
          style={{
            backgroundColor: selectedCategory.bgColor,
            color: selectedCategory.color,
            borderColor: selectedCategory.borderColor
          }}
        >
          {CATEGORIES.map(category => (
            <option key={category.id} value={category.id}>
              {category.icon} {category.label}
            </option>
          ))}
        </select>
        
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default CategorySelector