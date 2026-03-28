import { createContext, useState, useContext, useEffect } from 'react';
import { 
  getCategories as fetchCategories,
  createCategory as createNewCategory,
  updateCategory as updateExistingCategory,
  deleteCategory as deleteExistingCategory
} from '../api/dataService';
import { useAuth } from './AuthContext';

const CategoriesContext = createContext();

export const useCategories = () => useContext(CategoriesContext);

// Default categories
const defaultCategories = [
  { id: 'salary', name: 'Salary', type: 'income', color: '#4cc9f0', icon: '💰' },
  { id: 'bonus', name: 'Bonus', type: 'income', color: '#4361ee', icon: '🎁' },
  { id: 'investment', name: 'Investment', type: 'income', color: '#3f37c9', icon: '📈' },
  { id: 'freelance', name: 'Freelance', type: 'income', color: '#7209b7', icon: '💻' },
  { id: 'rental', name: 'Rental Income', type: 'income', color: '#3a0ca3', icon: '🏠' },
  { id: 'refund', name: 'Refunds', type: 'income', color: '#480ca8', icon: '💵' },
  { id: 'dividends', name: 'Dividends', type: 'income', color: '#560bad', icon: '📊' },
  { id: 'gifts', name: 'Gifts Received', type: 'income', color: '#f72585', icon: '🎀' },
  { id: 'other-income', name: 'Other Income', type: 'income', color: '#4895ef', icon: '💵' },
  
  { id: 'groceries', name: 'Groceries', type: 'expense', color: '#f72585', icon: '🛒' },
  { id: 'utilities', name: 'Utilities', type: 'expense', color: '#b5179e', icon: '💡' },
  { id: 'rent', name: 'Rent/Mortgage', type: 'expense', color: '#7209b7', icon: '🏠' },
  { id: 'transportation', name: 'Transportation', type: 'expense', color: '#560bad', icon: '🚗' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', color: '#480ca8', icon: '🎬' },
  { id: 'education', name: 'Education', type: 'expense', color: '#3a0ca3', icon: '📚' },
  { id: 'healthcare', name: 'Healthcare', type: 'expense', color: '#3f37c9', icon: '🏥' },
  { id: 'shopping', name: 'Shopping', type: 'expense', color: '#4361ee', icon: '👕' },
  { id: 'travel', name: 'Travel', type: 'expense', color: '#4895ef', icon: '✈️' },
  { id: 'food', name: 'Food & Dining', type: 'expense', color: '#4cc9f0', icon: '🍔' },
  { id: 'subscriptions', name: 'Subscriptions', type: 'expense', color: '#f94144', icon: '📱' },
  { id: 'insurance', name: 'Insurance', type: 'expense', color: '#f3722c', icon: '🔒' },
  { id: 'childcare', name: 'Childcare', type: 'expense', color: '#f8961e', icon: '👶' },
  { id: 'pets', name: 'Pets', type: 'expense', color: '#f9844a', icon: '🐾' },
  { id: 'gifts-given', name: 'Gifts Given', type: 'expense', color: '#f9c74f', icon: '🎁' },
  { id: 'fitness', name: 'Fitness', type: 'expense', color: '#90be6d', icon: '🏋️' },
  { id: 'beauty', name: 'Beauty & Personal Care', type: 'expense', color: '#43aa8b', icon: '💇' },
  { id: 'electronics', name: 'Electronics', type: 'expense', color: '#4d908e', icon: '🖥️' },
  { id: 'home-repair', name: 'Home Repair', type: 'expense', color: '#577590', icon: '🔨' },
  { id: 'charity', name: 'Charity & Donations', type: 'expense', color: '#277da1', icon: '🤲' },
  { id: 'other-expense', name: 'Other Expense', type: 'expense', color: '#f94144', icon: '📝' },
];

export const CategoriesProvider = ({ children }) => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  // Load categories from local storage
  useEffect(() => {
    if (!currentUser) {
      setCategories([]);
      setLoading(false);
      return;
    }

    const loadCategories = async () => {
      try {
        setLoading(true);
        const data = await fetchCategories();
        setCategories(data);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to fetch categories');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, [currentUser]);

  const addCategory = async (category) => {
    if (!currentUser) return null;
    
    try {
      setError(null);
      setLoading(true);
      
      const createdCategory = await createNewCategory(category);
      
      // Add to local state
      setCategories(prevCategories => [...prevCategories, createdCategory]);
      
      return createdCategory;
    } catch (err) {
      setError(err.message || 'Failed to add category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateCategory = async (id, updatedCategory) => {
    if (!currentUser) return;
    
    try {
      setError(null);
      setLoading(true);
      
      const result = await updateExistingCategory(id, updatedCategory);
      
      // Update in local state
      setCategories(prevCategories => 
        prevCategories.map(category => 
          category._id === id ? result : category
        )
      );
      
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteCategory = async (id) => {
    if (!currentUser) return;
    
    try {
      setError(null);
      setLoading(true);
      
      await deleteExistingCategory(id);
      
      // Remove from local state
      setCategories(prevCategories => 
        prevCategories.filter(category => category._id !== id)
      );
    } catch (err) {
      setError(err.message || 'Failed to delete category');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getCategoryById = (id) => {
    return categories.find((category) => (category._id === id || category.id === id)) || null;
  };

  const getIncomeCategories = () => {
    return categories.filter((category) => category.type === 'income');
  };

  const getExpenseCategories = () => {
    return categories.filter((category) => category.type === 'expense');
  };

  return (
    <CategoriesContext.Provider
      value={{
        categories,
        loading,
        error,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategoryById,
        getIncomeCategories,
        getExpenseCategories,
      }}
    >
      {children}
    </CategoriesContext.Provider>
  );
}; 