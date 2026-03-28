import { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import MonthYearPicker from './MonthYearPicker';
import MonthlyTrendsChart from './MonthlyTrendsChart';
import { formatIndianLargeNumber } from '../assets/utils/chartUtils';

const Reports = () => {
  const { 
    transactions,
    calculateTotalIncome,
    calculateTotalExpenses,
    calculateBalance,
    getTransactionsByMonth,
    getExpensesByCategory
  } = useTransactions();
  
  const { getCategoryById } = useCategories();
  
  const [currentDate] = useState(new Date());
  const [month, setMonth] = useState(currentDate.getMonth());
  const [year, setYear] = useState(currentDate.getFullYear());
  const [reportType, setReportType] = useState('monthly');
  const [monthlyData, setMonthlyData] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [topExpenseCategories, setTopExpenseCategories] = useState([]);
  const [savingsRate, setSavingsRate] = useState(0);

  // Calculate data for monthly report
  useEffect(() => {
    if (reportType === 'monthly') {
      const data = [];
      
      // For monthly report, get data for the last 6 months
      for (let i = 0; i < 6; i++) {
        const reportDate = new Date(year, month);
        reportDate.setMonth(reportDate.getMonth() - i);
        
        const reportMonth = reportDate.getMonth();
        const reportYear = reportDate.getFullYear();
        
        const income = calculateTotalIncome(reportMonth, reportYear);
        const expenses = calculateTotalExpenses(reportMonth, reportYear);
        const balance = calculateBalance(reportMonth, reportYear);
        
        data.unshift({
          month: reportMonth,
          year: reportYear,
          income,
          expenses,
          balance,
          label: reportDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
        });
      }
      
      setMonthlyData(data);
      
      // Calculate savings rate
      const totalIncome = data.reduce((sum, item) => sum + item.income, 0);
      const totalExpenses = data.reduce((sum, item) => sum + item.expenses, 0);
      
      if (totalIncome > 0) {
        setSavingsRate(((totalIncome - totalExpenses) / totalIncome) * 100);
      } else {
        setSavingsRate(0);
      }
    }
  }, [month, year, reportType, calculateTotalIncome, calculateTotalExpenses, calculateBalance]);

  // Calculate data for category report
  useEffect(() => {
    if (reportType === 'category') {
      const expensesByCategory = getExpensesByCategory(month, year);
      const totalExpenses = Object.values(expensesByCategory).reduce((sum, amount) => sum + amount, 0);
      
      // Convert to array of objects with category details
      const data = Object.entries(expensesByCategory).map(([categoryId, amount]) => {
        const category = getCategoryById(categoryId);
        return {
          categoryId,
          name: category ? category.name : 'Uncategorized',
          icon: category ? category.icon : '📝',
          color: category ? category.color : '#ccc',
          amount,
          percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0
        };
      });
      
      // Sort by amount (highest first)
      data.sort((a, b) => b.amount - a.amount);
      
      setCategoryData(data);
      
      // Set top expense categories (top 5)
      setTopExpenseCategories(data.slice(0, 5));
    }
  }, [month, year, reportType, getExpensesByCategory, getCategoryById]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };

  const handleReportTypeChange = (type) => {
    setReportType(type);
  };

  // Get the maximum value for the chart scale
  const getMaxValue = () => {
    if (reportType === 'monthly') {
      const maxIncome = Math.max(...monthlyData.map(d => d.income));
      const maxExpenses = Math.max(...monthlyData.map(d => d.expenses));
      return Math.max(maxIncome, maxExpenses);
    }
    return 0;
  };

  const maxValue = getMaxValue();

  const totalIncome = calculateTotalIncome ? calculateTotalIncome(month, year) : 0;
  const totalExpenses = calculateTotalExpenses ? calculateTotalExpenses(month, year) : 0;
  const balance = calculateBalance ? calculateBalance(month, year) : 0;

  return (
    <div className="reports-page">
      <div className="page-header">
        <h2>Financial Reports</h2>
        <div className="header-actions">
          <MonthYearPicker
            month={month}
            setMonth={setMonth}
            year={year}
            setYear={setYear}
          />
        </div>
      </div>

      <div className="report-summary-cards">
        <div className="card summary-card">
          <div className="summary-icon income">💰</div>
          <div className="summary-details">
            <h3>Total Income</h3>
            <p className="summary-amount">{formatIndianLargeNumber(totalIncome)}</p>
          </div>
        </div>

        <div className="card summary-card">
          <div className="summary-icon expense">💸</div>
          <div className="summary-details">
            <h3>Total Expenses</h3>
            <p className="summary-amount">{formatIndianLargeNumber(totalExpenses)}</p>
          </div>
        </div>

        <div className="card summary-card">
          <div className={`summary-icon ${balance >= 0 ? 'positive' : 'negative'}`}>
            {balance >= 0 ? '✅' : '⚠️'}
          </div>
          <div className="summary-details">
            <h3>Balance</h3>
            <p className={`summary-amount ${balance >= 0 ? 'positive' : 'negative'}`}>
              {formatIndianLargeNumber(balance)}
            </p>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Monthly Trends</h3>
        </div>
        <div className="card-content">
          <div className="report-tabs">
            <button 
              className={`tab-button ${reportType === 'monthly' ? 'active' : ''}`}
              onClick={() => handleReportTypeChange('monthly')}
            >
              Monthly Overview
            </button>
            <button 
              className={`tab-button ${reportType === 'category' ? 'active' : ''}`}
              onClick={() => handleReportTypeChange('category')}
            >
              Category Breakdown
            </button>
          </div>
          
          {reportType === 'monthly' && (
            <div className="monthly-report">
              <div className="savings-rate">
                <h4>Overall Savings Rate</h4>
                <div className="rate-value">
                  <span className={savingsRate >= 0 ? 'positive' : 'negative'}>
                    {savingsRate.toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <MonthlyTrendsChart months={6} height={300} />
            </div>
          )}
          
          {reportType === 'category' && (
            <div className="category-report">
              <h4>Top Expense Categories</h4>
              {topExpenseCategories.length > 0 ? (
                <div className="category-list">
                  {topExpenseCategories.map(category => (
                    <div key={category.categoryId} className="category-item">
                      <div className="category-icon" style={{ backgroundColor: category.color }}>
                        {category.icon}
                      </div>
                      <div className="category-info">
                        <div className="category-name">{category.name}</div>
                        <div className="category-bar-container">
                          <div 
                            className="category-bar"
                            style={{ 
                              width: `${category.percentage}%`,
                              backgroundColor: category.color 
                            }}
                          ></div>
                        </div>
                        <div className="category-stats">
                          <span>{formatCurrency(category.amount)}</span>
                          <span>{category.percentage.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-data">No expense data available for this month</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports; 