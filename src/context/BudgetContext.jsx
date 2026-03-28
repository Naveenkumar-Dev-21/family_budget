import { createContext, useContext, useState, useEffect } from 'react';
import { 
  getAllTransactions, 
  createTransaction, 
  updateTransaction, 
  deleteTransaction,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllBudgets,
  createBudget,
  updateBudget,
  deleteBudget
} from '../api/dataService';

const BudgetContext = createContext();

export const useBudget = () => {
  return useContext(BudgetContext);
};

export const BudgetProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load data on initial render
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const transactionsData = await getAllTransactions();
        const categoriesData = await getAllCategories();
        const budgetsData = await getAllBudgets();
        
        setTransactions(transactionsData);
        setCategories(categoriesData);
        setBudgets(budgetsData);
      } catch (err) {
        setError(err.message || 'Failed to load data');
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Transaction functions
  const addTransaction = async (transaction) => {
    setError(null);
    try {
      const newTransaction = await createTransaction(transaction);
      setTransactions(prev => [...prev, newTransaction]);
      return newTransaction;
    } catch (err) {
      setError(err.message || 'Failed to add transaction');
      throw err;
    }
  };

  const editTransaction = async (id, updatedTransaction) => {
    setError(null);
    try {
      const result = await updateTransaction(id, updatedTransaction);
      setTransactions(prev => 
        prev.map(transaction => transaction.id === id ? result : transaction)
      );
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update transaction');
      throw err;
    }
  };

  const removeTransaction = async (id) => {
    setError(null);
    try {
      await deleteTransaction(id);
      setTransactions(prev => prev.filter(transaction => transaction.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to remove transaction');
      throw err;
    }
  };

  // Category functions
  const addCategory = async (category) => {
    setError(null);
    try {
      const newCategory = await createCategory(category);
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
    } catch (err) {
      setError(err.message || 'Failed to add category');
      throw err;
    }
  };

  const editCategory = async (id, updatedCategory) => {
    setError(null);
    try {
      const result = await updateCategory(id, updatedCategory);
      setCategories(prev => 
        prev.map(category => category.id === id ? result : category)
      );
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update category');
      throw err;
    }
  };

  const removeCategory = async (id) => {
    setError(null);
    try {
      await deleteCategory(id);
      setCategories(prev => prev.filter(category => category.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to remove category');
      throw err;
    }
  };

  // Budget functions
  const addBudget = async (budget) => {
    setError(null);
    try {
      const newBudget = await createBudget(budget);
      setBudgets(prev => [...prev, newBudget]);
      return newBudget;
    } catch (err) {
      setError(err.message || 'Failed to add budget');
      throw err;
    }
  };

  const editBudget = async (id, updatedBudget) => {
    setError(null);
    try {
      const result = await updateBudget(id, updatedBudget);
      setBudgets(prev => 
        prev.map(budget => budget.id === id ? result : budget)
      );
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update budget');
      throw err;
    }
  };

  const removeBudget = async (id) => {
    setError(null);
    try {
      await deleteBudget(id);
      setBudgets(prev => prev.filter(budget => budget.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to remove budget');
      throw err;
    }
  };

  const value = {
    transactions,
    categories,
    budgets,
    loading,
    error,
    addTransaction,
    editTransaction,
    removeTransaction,
    addCategory,
    editCategory,
    removeCategory,
    addBudget,
    editBudget,
    removeBudget
  };

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
};

export default BudgetContext; 