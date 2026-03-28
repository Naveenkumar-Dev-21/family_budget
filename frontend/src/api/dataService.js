// MongoDB-based data service for managing transactions, categories, and budgets
import axios from 'axios';

// Base API URL - Update this to match your backend server
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const userData = JSON.parse(localStorage.getItem('userData'));
  if (userData && userData.token) {
    config.headers.Authorization = `Bearer ${userData.token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid, clear user data
      localStorage.removeItem('userData');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Default categories to create for new users
const DEFAULT_CATEGORIES = [
  {
    name: 'Groceries',
    icon: '🍎',
    type: 'expense',
    color: '#4361ee',
  },
  {
    name: 'Rent',
    icon: '🏠',
    type: 'expense',
    color: '#f72585',
  },
  {
    name: 'Salary',
    icon: '💰',
    type: 'income',
    color: '#20bf55',
  },
  {
    name: 'Entertainment',
    icon: '🎬',
    type: 'expense',
    color: '#8338ec',
  },
  {
    name: 'Transportation',
    icon: '🚗',
    type: 'expense',
    color: '#ff6b6b',
  },
  {
    name: 'Healthcare',
    icon: '🏥',
    type: 'expense',
    color: '#ffa726',
  },
];

// Initialize default categories for new users
export const initializeDefaultCategories = async () => {
  try {
    const existingCategories = await getCategories();
    if (existingCategories.length === 0) {
      // Create default categories
      for (const category of DEFAULT_CATEGORIES) {
        await createCategory(category);
      }
    }
  } catch (error) {
    console.error('Error initializing default categories:', error);
  }
};

// ==================== TRANSACTION FUNCTIONS ====================

// Get all transactions
export const getTransactions = async () => {
  try {
    const response = await api.get('/transactions');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch transactions');
  }
};

// Create a new transaction
export const createTransaction = async (transactionData) => {
  try {
    const response = await api.post('/transactions', transactionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create transaction');
  }
};

// Update a transaction
export const updateTransaction = async (id, transactionData) => {
  try {
    const response = await api.put(`/transactions/${id}`, transactionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update transaction');
  }
};

// Delete a transaction
export const deleteTransaction = async (id) => {
  try {
    await api.delete(`/transactions/${id}`);
    return { message: 'Transaction deleted successfully' };
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to delete transaction');
  }
};

// ==================== CATEGORY FUNCTIONS ====================

// Get all categories
export const getCategories = async () => {
  try {
    const response = await api.get('/categories');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch categories');
  }
};

// Create a new category
export const createCategory = async (categoryData) => {
  try {
    const response = await api.post('/categories', categoryData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to create category');
  }
};

// Update a category
export const updateCategory = async (id, categoryData) => {
  try {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update category');
  }
};

// Delete a category
export const deleteCategory = async (id) => {
  try {
    await api.delete(`/categories/${id}`);
    return { message: 'Category deleted successfully' };
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to delete category');
  }
};

// ==================== BUDGET FUNCTIONS ====================

// Get all budgets
export const getBudgets = async () => {
  try {
    const response = await api.get('/budgets');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to fetch budgets');
  }
};

// Create or update a budget
export const saveBudget = async (budgetData) => {
  try {
    const response = await api.post('/budgets', budgetData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to save budget');
  }
};

// ==================== HELPER FUNCTIONS ====================

// Get transactions by category
export const getTransactionsByCategory = async (categoryName) => {
  try {
    const transactions = await getTransactions();
    return transactions.filter(transaction => transaction.category === categoryName);
  } catch (error) {
    throw new Error('Failed to fetch transactions by category');
  }
};

// Get transactions by date range
export const getTransactionsByDateRange = async (startDate, endDate) => {
  try {
    const transactions = await getTransactions();
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate >= new Date(startDate) && transactionDate <= new Date(endDate);
    });
  } catch (error) {
    throw new Error('Failed to fetch transactions by date range');
  }
};

// Get transactions by type (income/expense)
export const getTransactionsByType = async (type) => {
  try {
    const transactions = await getTransactions();
    return transactions.filter(transaction => transaction.type === type);
  } catch (error) {
    throw new Error('Failed to fetch transactions by type');
  }
};

// Get monthly summary
export const getMonthlySummary = async (month, year) => {
  try {
    const transactions = await getTransactions();
    const monthlyTransactions = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return transactionDate.getMonth() === month && transactionDate.getFullYear() === year;
    });

    const income = monthlyTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = monthlyTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      income,
      expenses,
      balance: income - expenses,
      transactionCount: monthlyTransactions.length,
    };
  } catch (error) {
    throw new Error('Failed to get monthly summary');
  }
};

// Get category spending for a specific month
export const getCategorySpending = async (month, year) => {
  try {
    const transactions = await getTransactions();
    const monthlyExpenses = transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);
      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year &&
        transaction.type === 'expense'
      );
    });

    const categorySpending = {};
    monthlyExpenses.forEach(transaction => {
      if (categorySpending[transaction.category]) {
        categorySpending[transaction.category] += transaction.amount;
      } else {
        categorySpending[transaction.category] = transaction.amount;
      }
    });

    return categorySpending;
  } catch (error) {
    throw new Error('Failed to get category spending');
  }
};