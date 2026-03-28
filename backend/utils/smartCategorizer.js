const keywords = {
  Food: ['swiggy', 'zomato', 'restaurant', 'mcdonalds', 'kfc', 'starbucks', 'grocery', 'supermarket', 'blinkit', 'zepto'],
  Travel: ['uber', 'ola', 'rapido', 'petrol', 'diesel', 'fuel', 'metro', 'train', 'irctc', 'airline', 'indigo', 'goibibo'],
  Rent: ['rent', 'landlord', 'maintenance', 'electricity', 'water bill'],
  Education: ['school', 'college', 'tuition', 'semester', 'udemy', 'coursera', 'book'],
  Medical: ['doctor', 'hospital', 'pharmacy', 'medicine', 'apollo', 'pharmeasy', 'pathology'],
  Salary: ['salary', 'credit', 'payment from', 'remuneration'],
  Investment: ['zerodha', 'upstox', 'mutual fund', 'stocks', 'dividend', 'fd interest'],
};

const smartCategorize = (description) => {
  if (!description) return 'Others';
  
  const desc = description.toLowerCase();
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => desc.includes(word))) {
      return category;
    }
  }
  
  return 'Others';
};

export default smartCategorize;
