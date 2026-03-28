import { createContext, useState, useContext, useEffect } from 'react';
import { useTransactions } from './TransactionsContext';

const BudgetsContext = createContext();

export const useBudgets = () => useContext(BudgetsContext);

export const BudgetsProvider = ({ children }) => {
  const [budgets, setBudgets] = useState(() => {
    const storedBudgets = localStorage.getItem('budgets');
    return storedBudgets ? JSON.parse(storedBudgets) : [];
  });

  const [expensesByCategory, setExpensesByCategory] = useState({});
  const { getExpensesByCategory } = useTransactions() || {};

  useEffect(() => {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }, [budgets]);

  const addBudget = (budget) => {
    const newBudget = {
      ...budget,
      id: Date.now().toString(),
    };
    setBudgets([...budgets, newBudget]);
  };

  const updateBudget = (updatedBudget) => {
    setBudgets(
      budgets.map((budget) =>
        budget.id === updatedBudget.id ? updatedBudget : budget
      )
    );
  };

  const deleteBudget = (id) => {
    setBudgets(budgets.filter((budget) => budget.id !== id));
  };

  const getBudgetByCategoryId = (categoryId) => {
    return budgets.find((budget) => budget.categoryId === categoryId) || null;
  };

  const getBudgetsByMonth = (month, year) => {
    return budgets.filter(
      (budget) =>
        budget.month === month && budget.year === year
    );
  };

  const getCurrentMonthBudgets = () => {
    const currentDate = new Date();
    return getBudgetsByMonth(
      currentDate.getMonth(),
      currentDate.getFullYear()
    );
  };

  const calculateBudgetStatus = (categoryId, month, year) => {
    const budget = budgets.find(
      (b) =>
        b.categoryId === categoryId &&
        b.month === month &&
        b.year === year
    );

    if (!budget || !getExpensesByCategory) return null;

    const expenses = getExpensesByCategory(month, year);
    const spent = expenses[categoryId] || 0;
    const remaining = budget.amount - spent;
    const percentage = (spent / budget.amount) * 100;

    // Define thresholds for more granular budget status
    let status;
    if (percentage >= 100) {
      status = 'exceeded';
    } else if (percentage >= 90) {
      status = 'critical';
    } else if (percentage >= 75) {
      status = 'warning';
    } else if (percentage >= 50) {
      status = 'attention';
    } else {
      status = 'good';
    }

    return {
      budgetId: budget.id,
      categoryId,
      budgetAmount: budget.amount,
      spent,
      remaining,
      percentage,
      status,
    };
  };

  const getAllBudgetStatuses = (month, year) => {
    if (!getExpensesByCategory) return [];
    
    const monthBudgets = getBudgetsByMonth(month, year);
    return monthBudgets.map((budget) =>
      calculateBudgetStatus(budget.categoryId, month, year)
    ).filter(status => status !== null);
  };

  return (
    <BudgetsContext.Provider
      value={{
        budgets,
        addBudget,
        updateBudget,
        deleteBudget,
        getBudgetByCategoryId,
        getBudgetsByMonth,
        getCurrentMonthBudgets,
        calculateBudgetStatus,
        getAllBudgetStatuses,
      }}
    >
      {children}
    </BudgetsContext.Provider>
  );
}; 