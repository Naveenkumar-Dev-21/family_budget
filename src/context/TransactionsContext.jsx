import { createContext, useState, useContext, useEffect } from 'react';
import { 
  getTransactions as fetchTransactions, 
  createTransaction as createNewTransaction,
  updateTransaction as updateExistingTransaction,
  deleteTransaction as deleteExistingTransaction
} from '../api/dataService';
import { useAuth } from './AuthContext';

const TransactionsContext = createContext();

export const useTransactions = () => useContext(TransactionsContext);

export const TransactionsProvider = ({ children }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { currentUser } = useAuth();

  // Load transactions from local storage when user changes
  useEffect(() => {
    if (!currentUser) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    const loadTransactions = async () => {
      try {
        setLoading(true);
        const data = await fetchTransactions();
        
        // Transform dates to ensure consistency
        const formattedTransactions = data.map(transaction => ({
          ...transaction,
          date: new Date(transaction.date).toISOString().split('T')[0],
          timestamp: transaction.timestamp || new Date(transaction.date).getTime()
        }));
        
        setTransactions(formattedTransactions);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to fetch transactions');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [currentUser]);

  const addTransaction = async (transaction) => {
    if (!currentUser) return null;
    
    try {
      setError(null);
      setLoading(true);
      
      const newTransaction = {
        ...transaction,
        date: transaction.date || new Date().toISOString().split('T')[0]
      };
      
      const createdTransaction = await createNewTransaction(newTransaction);
      
      // Add to local state
      setTransactions(prevTransactions => [
        {
          ...createdTransaction,
          date: new Date(createdTransaction.date).toISOString().split('T')[0]
        },
        ...prevTransactions
      ]);
      
      return createdTransaction;
    } catch (err) {
      setError(err.message || 'Failed to add transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateTransaction = async (updatedTransaction) => {
    if (!currentUser) return;
    
    try {
      setError(null);
      setLoading(true);
      
      const result = await updateExistingTransaction(updatedTransaction._id, updatedTransaction);
      
      // Update in local state
      setTransactions(prevTransactions => 
        prevTransactions.map(transaction => 
          transaction._id === result._id 
            ? { ...result, date: new Date(result.date).toISOString().split('T')[0] } 
            : transaction
        )
      );
      
      return result;
    } catch (err) {
      setError(err.message || 'Failed to update transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteTransaction = async (id) => {
    if (!currentUser) return;
    
    try {
      setError(null);
      setLoading(true);
      
      await deleteExistingTransaction(id);
      
      // Remove from local state
      setTransactions(prevTransactions => 
        prevTransactions.filter(transaction => transaction._id !== id)
      );
    } catch (err) {
      setError(err.message || 'Failed to delete transaction');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const getTransactionsByMonth = (month, year) => {
    return transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.date);
      return (
        transactionDate.getMonth() === month &&
        transactionDate.getFullYear() === year
      );
    });
  };

  const getTransactionsByCategory = (categoryId) => {
    return transactions.filter(
      (transaction) => transaction.categoryId === categoryId
    );
  };

  const calculateTotalIncome = (month, year) => {
    const monthlyTransactions = month !== undefined && year !== undefined 
      ? getTransactionsByMonth(month, year) 
      : transactions;
      
    return monthlyTransactions
      .filter((transaction) => transaction.type === 'income')
      .reduce((total, transaction) => total + Number(transaction.amount), 0);
  };

  const calculateTotalExpenses = (month, year) => {
    const monthlyTransactions = month !== undefined && year !== undefined 
      ? getTransactionsByMonth(month, year) 
      : transactions;
      
    return monthlyTransactions
      .filter((transaction) => transaction.type === 'expense')
      .reduce((total, transaction) => total + Number(transaction.amount), 0);
  };

  const calculateBalance = (month, year) => {
    return calculateTotalIncome(month, year) - calculateTotalExpenses(month, year);
  };

  const getExpensesByCategory = (month, year) => {
    const monthlyTransactions = month !== undefined && year !== undefined 
      ? getTransactionsByMonth(month, year) 
      : transactions;
      
    const expensesByCategory = {};
    
    monthlyTransactions
      .filter((transaction) => transaction.type === 'expense')
      .forEach((transaction) => {
        if (expensesByCategory[transaction.categoryId]) {
          expensesByCategory[transaction.categoryId] += Number(transaction.amount);
        } else {
          expensesByCategory[transaction.categoryId] = Number(transaction.amount);
        }
      });
      
    return expensesByCategory;
  };

  return (
    <TransactionsContext.Provider
      value={{
        transactions,
        loading,
        error,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        getTransactionsByMonth,
        getTransactionsByCategory,
        calculateTotalIncome,
        calculateTotalExpenses,
        calculateBalance,
        getExpensesByCategory
      }}
    >
      {children}
    </TransactionsContext.Provider>
  );
}; 