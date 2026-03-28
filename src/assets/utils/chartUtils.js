// Utility functions for chart components

/**
 * Formats a currency value for display in Indian Rupees
 * @param {number} value - The value to format
 * @param {string} currencyCode - The ISO currency code (default: INR)
 * @param {string} locale - The locale for formatting (default: en-IN)
 * @returns {string} The formatted currency string
 */
export const formatCurrency = (value, currencyCode = 'INR', locale = 'en-IN') => {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    notation: 'standard'
  }).format(value);
};

/**
 * Calculates the percentage of a value compared to a total
 * @param {number} value - The value to calculate percentage for
 * @param {number} total - The total value
 * @returns {number} The calculated percentage
 */
export const calculatePercentage = (value, total) => {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
};

/**
 * Generates a polarToCartesian coordinate
 * @param {number} centerX - The center X coordinate
 * @param {number} centerY - The center Y coordinate
 * @param {number} radius - The radius of the circle
 * @param {number} angleInDegrees - The angle in degrees
 * @returns {Object} The calculated x,y coordinates
 */
export const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

/**
 * Generates an SVG arc path
 * @param {number} x - The center X coordinate
 * @param {number} y - The center Y coordinate
 * @param {number} radius - The radius of the arc
 * @param {number} startAngle - The starting angle in degrees
 * @param {number} endAngle - The ending angle in degrees
 * @returns {string} The SVG path string
 */
export const describeArc = (x, y, radius, startAngle, endAngle) => {
  const start = polarToCartesian(x, y, radius, endAngle);
  const end = polarToCartesian(x, y, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
  
  return [
    "M", start.x, start.y, 
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "L", x, y,
    "Z"
  ].join(" ");
};

/**
 * Calculates angles for donut chart segments
 * @param {Array} items - Array of items with values
 * @param {Function} getValue - Function to extract the value from an item
 * @returns {Array} Array of items with startAngle and endAngle added
 */
export const calculateDonutAngles = (items, getValue) => {
  const total = items.reduce((sum, item) => sum + getValue(item), 0);
  
  if (total === 0) return [];
  
  let currentAngle = 0;
  
  return items.map(item => {
    const value = getValue(item);
    const angleSize = (value / total) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angleSize;
    
    currentAngle = endAngle;
    
    return {
      ...item,
      startAngle,
      endAngle
    };
  });
};

/**
 * Gets a color for a category based on its index or existing color
 * @param {Object} category - The category object
 * @param {number} index - The index of the category in the array
 * @returns {string} The color hex code
 */
export const getCategoryColor = (category, index) => {
  if (category.color) return category.color;
  
  // Fallback colors if no color is specified
  const defaultColors = [
    '#4299E1', // Blue
    '#48BB78', // Green
    '#ED8936', // Orange
    '#9F7AEA', // Purple
    '#F56565', // Red
    '#38B2AC', // Teal
    '#ECC94B', // Yellow
    '#667EEA', // Indigo
    '#FC8181', // Pink
    '#68D391', // Light Green
    '#4FD1C5', // Light Teal
    '#F687B3', // Light Pink
    '#B794F4', // Light Purple
    '#FBD38D', // Light Orange
    '#90CDF4'  // Light Blue
  ];
  
  return defaultColors[index % defaultColors.length];
};

/**
 * Shortens long text with ellipsis
 * @param {string} text - The text to shorten
 * @param {number} maxLength - Maximum length before shortening
 * @returns {string} The shortened text
 */
export const shortenText = (text, maxLength = 20) => {
  if (!text) return '';
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

/**
 * Sorts items by their value
 * @param {Array} items - The array of items to sort
 * @param {Function} getValue - Function to extract the sort value
 * @param {boolean} ascending - Whether to sort in ascending order
 * @returns {Array} The sorted array
 */
export const sortByValue = (items, getValue, ascending = false) => {
  return [...items].sort((a, b) => {
    const valueA = getValue(a);
    const valueB = getValue(b);
    
    return ascending ? valueA - valueB : valueB - valueA;
  });
};

/**
 * Formats large numbers in Indian number system (lakhs, crores)
 * @param {number} value - The value to format
 * @returns {string} Formatted value with lakh/crore suffix
 */
export const formatIndianLargeNumber = (value) => {
  if (value >= 10000000) { // 1 crore = 10,000,000
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  } else if (value >= 100000) { // 1 lakh = 100,000
    return `₹${(value / 100000).toFixed(2)} L`;
  } else {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  }
}; 