import { motion } from 'framer-motion'
import { getCategoryById } from '../utils/categories'

const CategoryBadge = ({ categoryId, onClick, showIcon = true }) => {
  const category = getCategoryById(categoryId)

  return (
    <motion.div
      whileHover={onClick ? { scale: 1.05 } : {}}
      whileTap={onClick ? { scale: 0.95 } : {}}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${
        onClick ? 'cursor-pointer' : ''
      }`}
      style={{
        backgroundColor: category.bgColor,
        color: category.color,
        border: `1px solid ${category.borderColor}`
      }}
    >
      {showIcon && <span>{category.icon}</span>}
      <span>{category.label}</span>
    </motion.div>
  )
}

export default CategoryBadge