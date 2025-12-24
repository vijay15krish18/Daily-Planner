// Category definitions with icons and colors
export const CATEGORIES = [
  {
    id: 'fitness',
    label: 'Fitness',
    icon: '💪',
    color: '#FF6B6B',
    bgColor: '#FFE5E5',
    borderColor: '#FF6B6B'
  },
  {
    id: 'diet',
    label: 'Diet',
    icon: '🥗',
    color: '#51CF66',
    bgColor: '#E7F5E9',
    borderColor: '#51CF66'
  },
  {
    id: 'study',
    label: 'Study',
    icon: '📚',
    color: '#4C6EF5',
    bgColor: '#E7EDFF',
    borderColor: '#4C6EF5'
  },
  {
    id: 'work',
    label: 'Work',
    icon: '💼',
    color: '#FAB005',
    bgColor: '#FFF9DB',
    borderColor: '#FAB005'
  },
  {
    id: 'health',
    label: 'Health',
    icon: '❤️',
    color: '#FF6B9D',
    bgColor: '#FFE8F0',
    borderColor: '#FF6B9D'
  },
  {
    id: 'family',
    label: 'Family',
    icon: '👨‍👩‍👧',
    color: '#FF922B',
    bgColor: '#FFF4E6',
    borderColor: '#FF922B'
  },
  {
    id: 'money',
    label: 'Money',
    icon: '💰',
    color: '#20C997',
    bgColor: '#D3F9EE',
    borderColor: '#20C997'
  },
  {
    id: 'social',
    label: 'Social',
    icon: '🎉',
    color: '#B197FC',
    bgColor: '#F3F0FF',
    borderColor: '#B197FC'
  },
  {
    id: 'productivity',
    label: 'Productivity',
    icon: '🚀',
    color: '#15AABF',
    bgColor: '#D9F6FB',
    borderColor: '#15AABF'
  },
  {
    id: 'sleep',
    label: 'Sleep',
    icon: '😴',
    color: '#9775FA',
    bgColor: '#F3F0FF',
    borderColor: '#9775FA'
  },
  {
    id: 'hobby',
    label: 'Hobby',
    icon: '🎨',
    color: '#FF8787',
    bgColor: '#FFE8E8',
    borderColor: '#FF8787'
  },
  {
    id: 'general',
    label: 'General',
    icon: '📝',
    color: '#868E96',
    bgColor: '#F1F3F5',
    borderColor: '#868E96'
  }
]

// Helper function to get category by id
export const getCategoryById = (id) => {
  return CATEGORIES.find(cat => cat.id === id) || CATEGORIES[CATEGORIES.length - 1]
}

// Helper function to get category colors
export const getCategoryColors = (categoryId) => {
  const category = getCategoryById(categoryId)
  return {
    color: category.color,
    bgColor: category.bgColor,
    borderColor: category.borderColor
  }
}