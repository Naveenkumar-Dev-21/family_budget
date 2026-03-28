import { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { motion } from 'framer-motion';

const MonthlyTrendsChart = ({ months = 6 }) => {
  const { 
    calculateTotalIncome,
    calculateTotalExpenses,
    calculateBalance
  } = useTransactions();
  
  const [trendsData, setTrendsData] = useState([]);
  const [maxValue, setMaxValue] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [activeDataset, setActiveDataset] = useState('all');

  useEffect(() => {
    const data = [];
    const currentDate = new Date();
    
    // Get data for the specified number of months
    for (let i = 0; i < months; i++) {
      const reportDate = new Date(currentDate);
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
    
    setTrendsData(data);
    
    // Calculate the max value for scaling
    const maxIncome = Math.max(...data.map(d => d.income));
    const maxExpenses = Math.max(...data.map(d => d.expenses));
    const maxBalance = Math.max(...data.map(d => Math.abs(d.balance)));
    setMaxValue(Math.max(maxIncome, maxExpenses, maxBalance) * 1.1); // Add 10% padding
  }, [calculateTotalIncome, calculateTotalExpenses, calculateBalance, months]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };

  // If no data or max value is 0, show a message
  if (trendsData.length === 0 || maxValue === 0) {
    return (
      <motion.div 
        className="no-data"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        No data available for monthly trends
      </motion.div>
    );
  }

  // Calculate position for points and lines
  const chartHeight = 300;
  const chartWidth = 100 * trendsData.length; // Each month gets 100px width
  
  const getY = (value) => {
    return chartHeight - (Math.abs(value) / maxValue) * chartHeight + 20;
  };
  
  const getX = (index) => {
    return (index * (chartWidth / (trendsData.length - 1))) + 50; // 50px left padding
  };

  // Generate path for each line
  const generatePath = (dataKey) => {
    return trendsData.map((data, index) => {
      const x = getX(index);
      const y = getY(data[dataKey]);
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  const incomePath = generatePath('income');
  const expensesPath = generatePath('expenses');
  const balancePath = generatePath('balance');

  // Toggle dataset visibility
  const toggleDataset = (dataset) => {
    if (activeDataset === dataset) {
      setActiveDataset('all');
    } else {
      setActiveDataset(dataset);
    }
  };

  // Show all datasets by default
  const showIncome = activeDataset === 'all' || activeDataset === 'income';
  const showExpenses = activeDataset === 'all' || activeDataset === 'expenses';
  const showBalance = activeDataset === 'all' || activeDataset === 'balance';

  return (
    <div className="trends-chart-container">
      <div className="chart-header">
        <h3>Monthly Financial Trends</h3>
        <div className="chart-legend">
          <button 
            className={`legend-button ${showIncome ? 'active' : ''}`}
            onClick={() => toggleDataset('income')}
          >
            <span className="legend-color income"></span>
            <span className="legend-text">Income</span>
          </button>
          <button 
            className={`legend-button ${showExpenses ? 'active' : ''}`}
            onClick={() => toggleDataset('expenses')}
          >
            <span className="legend-color expenses"></span>
            <span className="legend-text">Expenses</span>
          </button>
          <button 
            className={`legend-button ${showBalance ? 'active' : ''}`}
            onClick={() => toggleDataset('balance')}
          >
            <span className="legend-color balance"></span>
            <span className="legend-text">Balance</span>
          </button>
        </div>
      </div>
      
      <div className="line-chart-container">
        <div className="y-axis">
          <div className="axis-label">{formatCurrency(maxValue)}</div>
          <div className="axis-label">{formatCurrency(maxValue / 2)}</div>
          <div className="axis-label">{formatCurrency(0)}</div>
        </div>
        
        <div className="chart-area">
          <svg width="100%" height={chartHeight + 50} viewBox={`0 0 ${chartWidth + 100} ${chartHeight + 50}`} preserveAspectRatio="xMidYMid meet">
            {/* Grid lines */}
            <line x1="50" y1={getY(maxValue)} x2={chartWidth + 50} y2={getY(maxValue)} className="grid-line" />
            <line x1="50" y1={getY(maxValue / 2)} x2={chartWidth + 50} y2={getY(maxValue / 2)} className="grid-line" />
            <line x1="50" y1={getY(0)} x2={chartWidth + 50} y2={getY(0)} className="grid-line" />
            
            {/* Y-axis */}
            <line x1="50" y1="20" x2="50" y2={chartHeight + 20} className="axis-line" />
            
            {/* Income Path & Points */}
            {showIncome && (
              <>
                <path d={incomePath} className="chart-path income" fill="none" />
                {trendsData.map((data, index) => (
                  <circle 
                    key={`income-${index}`}
                    cx={getX(index)} 
                    cy={getY(data.income)} 
                    r="6"
                    className="data-point income"
                    onMouseEnter={() => setSelectedPoint({ index, type: 'income' })}
                    onMouseLeave={() => setSelectedPoint(null)}
                  />
                ))}
              </>
            )}
            
            {/* Expenses Path & Points */}
            {showExpenses && (
              <>
                <path d={expensesPath} className="chart-path expense" fill="none" />
                {trendsData.map((data, index) => (
                  <circle 
                    key={`expense-${index}`}
                    cx={getX(index)} 
                    cy={getY(data.expenses)} 
                    r="6"
                    className="data-point expense"
                    onMouseEnter={() => setSelectedPoint({ index, type: 'expenses' })}
                    onMouseLeave={() => setSelectedPoint(null)}
                  />
                ))}
              </>
            )}
            
            {/* Balance Path & Points */}
            {showBalance && (
              <>
                <path d={balancePath} className="chart-path balance" fill="none" />
                {trendsData.map((data, index) => (
                  <circle 
                    key={`balance-${index}`}
                    cx={getX(index)} 
                    cy={getY(data.balance)} 
                    r="6"
                    className={`data-point balance ${data.balance >= 0 ? 'positive' : 'negative'}`}
                    onMouseEnter={() => setSelectedPoint({ index, type: 'balance' })}
                    onMouseLeave={() => setSelectedPoint(null)}
                  />
                ))}
              </>
            )}
            
            {/* X-axis labels */}
            {trendsData.map((data, index) => (
              <text 
                key={`label-${index}`}
                x={getX(index)} 
                y={chartHeight + 40} 
                textAnchor="middle"
                className="x-label"
              >
                {data.label}
              </text>
            ))}
          </svg>
          
          {/* Tooltip */}
          {selectedPoint && (
            <div 
              className="line-chart-tooltip"
              style={{
                left: `${getX(selectedPoint.index)}px`,
                top: `${getY(trendsData[selectedPoint.index][selectedPoint.type]) - 10}px`
              }}
            >
              <div className="tooltip-title">{trendsData[selectedPoint.index].label}</div>
              <div className={`tooltip-value ${selectedPoint.type}`}>
                <span>{selectedPoint.type.charAt(0).toUpperCase() + selectedPoint.type.slice(1)}:</span>
                <span className="tooltip-amount">{formatCurrency(trendsData[selectedPoint.index][selectedPoint.type])}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className="chart-summary">
        <div className="summary-card">
          <h4>Average Income</h4>
          <p className="summary-value income">
            {formatCurrency(trendsData.reduce((sum, data) => sum + data.income, 0) / trendsData.length)}
          </p>
        </div>
        <div className="summary-card">
          <h4>Average Expenses</h4>
          <p className="summary-value expense">
            {formatCurrency(trendsData.reduce((sum, data) => sum + data.expenses, 0) / trendsData.length)}
          </p>
        </div>
        <div className="summary-card">
          <h4>Average Balance</h4>
          <p className={`summary-value ${trendsData.reduce((sum, data) => sum + data.balance, 0) >= 0 ? 'positive' : 'negative'}`}>
            {formatCurrency(trendsData.reduce((sum, data) => sum + data.balance, 0) / trendsData.length)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MonthlyTrendsChart; 