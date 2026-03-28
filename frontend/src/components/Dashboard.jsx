import { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import { useBudgets } from '../context/BudgetsContext';
import { motion } from 'framer-motion';
import { FaMoneyBillWave, FaChartLine, FaBalanceScale } from 'react-icons/fa';
import MonthYearPicker from './MonthYearPicker';
import TransactionList from './TransactionList';
import { formatIndianLargeNumber } from '../assets/utils/chartUtils';

const Dashboard = () => {
  const { 
    transactions, 
    calculateTotalIncome, 
    calculateTotalExpenses, 
    calculateBalance,
    getTransactionsByMonth,
  } = useTransactions();

  const { getCategoryById } = useCategories();
  const { getAllBudgetStatuses } = useBudgets();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [month, setMonth] = useState(currentDate.getMonth());
  const [year, setYear] = useState(currentDate.getFullYear());
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [budgetStatuses, setBudgetStatuses] = useState([]);

  useEffect(() => {
    // Get recent transactions for the selected month/year
    const monthTransactions = getTransactionsByMonth(month, year);
    const sorted = [...monthTransactions].sort((a, b) => b.timestamp - a.timestamp);
    setRecentTransactions(sorted.slice(0, 5));

    // Get budget statuses
    const statuses = getAllBudgetStatuses(month, year);
    setBudgetStatuses(statuses.filter(status => status !== null));
  }, [month, year, transactions, getTransactionsByMonth, getAllBudgetStatuses]);

  const totalIncome = calculateTotalIncome(month, year);
  const totalExpenses = calculateTotalExpenses(month, year);
  const balance = calculateBalance(month, year);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        when: "beforeChildren",
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { type: "spring", stiffness: 300, damping: 24 }
    }
  };

  return (
    <motion.div 
      className="dashboard"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div className="dashboard-header" variants={itemVariants}>
        <h2>Dashboard</h2>
        <MonthYearPicker 
          month={month} 
          setMonth={setMonth} 
          year={year} 
          setYear={setYear} 
        />
      </motion.div>

      <div className="summary-cards">
        <motion.div 
          className="card summary-card"
          variants={itemVariants}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <div className="summary-icon income">
            <FaMoneyBillWave />
          </div>
          <div className="summary-details">
            <h3>Income</h3>
            <motion.p 
              className="summary-amount"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              {formatIndianLargeNumber(totalIncome)}
            </motion.p>
          </div>
        </motion.div>

        <motion.div 
          className="card summary-card"
          variants={itemVariants}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <div className="summary-icon expense">
            <FaChartLine />
          </div>
          <div className="summary-details">
            <h3>Expenses</h3>
            <motion.p 
              className="summary-amount"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              {formatIndianLargeNumber(totalExpenses)}
            </motion.p>
          </div>
        </motion.div>

        <motion.div 
          className="card summary-card"
          variants={itemVariants}
          whileHover={{ y: -5, transition: { duration: 0.2 } }}
        >
          <div className={`summary-icon ${balance >= 0 ? 'positive' : 'negative'}`}>
            <FaBalanceScale />
          </div>
          <div className="summary-details">
            <h3>Balance</h3>
            <motion.p 
              className={`summary-amount ${balance >= 0 ? 'positive' : 'negative'}`}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {formatIndianLargeNumber(balance)}
            </motion.p>
          </div>
        </motion.div>
      </div>

      <div className="dashboard-grid">
        <motion.div 
          className="card"
          variants={itemVariants}
        >
          <div className="card-header">
            <h3>Budget Status</h3>
          </div>
          <div className="budget-status-list">
            {budgetStatuses.length > 0 ? (
              budgetStatuses.map((status, index) => {
                const category = getCategoryById(status.categoryId);
                return (
                  <motion.div 
                    key={status.budgetId} 
                    className="budget-status-item"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 * index }}
                  >
                    <div className="budget-category">
                      <span className="category-icon">{category?.icon}</span>
                      <span>{category?.name}</span>
                    </div>
                    <div className="budget-bar-container">
                      <motion.div 
                        className={`budget-bar ${status.status}`} 
                        style={{ width: '0%' }}
                        animate={{ width: `${Math.min(status.percentage, 100)}%` }}
                        transition={{ duration: 1, delay: 0.2 * index }}
                      ></motion.div>
                    </div>
                    <div className="budget-amounts">
                      <span>{formatCurrency(status.spent)}</span>
                      <span>of {formatCurrency(status.budgetAmount)}</span>
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <motion.p 
                className="no-data"
                variants={itemVariants}
              >
                No budgets set for this month
              </motion.p>
            )}
          </div>
        </motion.div>

        <motion.div 
          className="card"
          variants={itemVariants}
        >
          <div className="card-header">
            <h3>Recent Transactions</h3>
          </div>
          {recentTransactions.length > 0 ? (
            <TransactionList transactions={recentTransactions} isCompact={true} />
          ) : (
            <motion.p 
              className="no-data"
              variants={itemVariants}
            >
              No transactions for this month
            </motion.p>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard; 