import { motion } from 'framer-motion'
import { CATEGORIES } from '../utils/categories'

const CategoryFilter = ({ selectedCategory, onSelectCategory, taskCounts }) => {
  const allCount = Object.values(taskCounts).reduce((sum, count) => sum + count, 0)

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
        Filter by Category
      </h3>
      
      <div className="flex flex-wrap gap-2">
        {/* All Categories */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelectCategory(null)}
          className={`
            px-4 py-2 rounded-lg font-medium text-sm transition-all
            flex items-center gap-2
            ${selectedCategory === null
              ? 'bg-[#6FEDD6] text-gray-800 shadow-md'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }
          `}
        >
          <span>All</span>
          {allCount > 0 && (
            <span className="px-2 py-0.5 bg-white/50 rounded-full text-xs font-bold">
              {allCount}
            </span>
          )}
        </motion.button>

        {/* Category Filters */}
        {CATEGORIES.map(category => {
          const count = taskCounts[category.id] || 0
          const isSelected = selectedCategory === category.id

          return (
            <motion.button
              key={category.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectCategory(category.id)}
              className={`
                px-4 py-2 rounded-lg font-medium text-sm transition-all
                flex items-center gap-2
                ${isSelected
                  ? 'shadow-md'
                  : 'hover:shadow-sm'
                }
              `}
              style={{
                backgroundColor: isSelected ? category.bgColor : '#F8F9FA',
                color: isSelected ? category.color : '#868E96',
                borderWidth: '2px',
                borderColor: isSelected ? category.borderColor : 'transparent'
              }}
            >
              <span>{category.icon}</span>
              <span>{category.label}</span>
              {count > 0 && (
                <span 
                  className="px-2 py-0.5 rounded-full text-xs font-bold"
                  style={{
                    backgroundColor: isSelected ? 'rgba(255,255,255,0.5)' : '#E9ECEF',
                    color: isSelected ? category.color : '#495057'
                  }}
                >
                  {count}
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export default CategoryFilter