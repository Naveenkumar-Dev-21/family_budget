import {
  FaHome,
  FaUtensils,
  FaCar,
  FaBriefcase,
  FaShoppingBag,
  FaPlane,
  FaHospital,
  FaGraduationCap,
  FaGamepad,
  FaGift,
  FaWrench,
  FaLaptop,
  FaPiggyBank,
  FaMoneyBillWave,
  FaSpa,
  FaQuestion
} from 'react-icons/fa';

// Map category names to their corresponding icons
const categoryIcons = {
  'Housing': FaHome,
  'Food': FaUtensils,
  'Transportation': FaCar,
  'Work': FaBriefcase,
  'Shopping': FaShoppingBag,
  'Travel': FaPlane,
  'Healthcare': FaHospital,
  'Education': FaGraduationCap,
  'Entertainment': FaGamepad,
  'Gifts': FaGift,
  'Maintenance': FaWrench,
  'Technology': FaLaptop,
  'Savings': FaPiggyBank,
  'Bills': FaMoneyBillWave,
  'Personal': FaSpa,
  // Default icon for any category not in this list
  'default': FaQuestion
};

// Function to get the icon component for a given category name
export const getCategoryIcon = (categoryName) => {
  // Try to find an exact match
  if (categoryIcons[categoryName]) {
    return categoryIcons[categoryName];
  }
  
  // Try to find a partial match by checking if the category name contains any of the keys
  for (const key in categoryIcons) {
    if (key !== 'default' && categoryName.toLowerCase().includes(key.toLowerCase())) {
      return categoryIcons[key];
    }
  }
  
  // Return default icon if no match found
  return categoryIcons.default;
};

// Generate a color based on the category name for consistent coloring
export const getCategoryColor = (categoryName, index = 0) => {
  const baseColors = [
    '#4299E1', // Blue
    '#48BB78', // Green
    '#F6AD55', // Orange
    '#F56565', // Red
    '#9F7AEA', // Purple
    '#ED64A6', // Pink
    '#38B2AC', // Teal
    '#ECC94B', // Yellow
    '#667EEA', // Indigo
    '#FC8181', // Light Red
    '#68D391', // Light Green
    '#63B3ED', // Light Blue
    '#B794F4', // Light Purple
    '#F687B3', // Light Pink
    '#4FD1C5', // Light Teal
    '#718096'  // Gray
  ];
  
  // If we have a specific index, use it to get a color
  if (index !== undefined && index >= 0) {
    return baseColors[index % baseColors.length];
  }
  
  // Otherwise generate a color based on category name
  let hash = 0;
  for (let i = 0; i < categoryName.length; i++) {
    hash = categoryName.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  return baseColors[Math.abs(hash) % baseColors.length];
};

export default categoryIcons; 