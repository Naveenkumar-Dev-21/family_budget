import React, { useState, useEffect } from 'react';
import { getCategoryIcon, getCategoryColor } from '../assets/utils/categoryIcons';

const CategoryBudgetChart = ({ categories, expenses, budgetPeriod }) => {
  const [totalBudget, setTotalBudget] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);
  const [categoryData, setCategoryData] = useState([]);
  
  useEffect(() => {
    if (!categories || !expenses) return;
    
    // Calculate total budget
    const totalBudgetAmount = categories.reduce((sum, category) => sum + (Number(category.budget) || 0), 0);
    setTotalBudget(totalBudgetAmount);
    
    // Calculate total spent
    let totalSpentAmount = 0;
    
    // Process category data
    const data = categories.map((category, index) => {
      // Calculate expenses for this category
      const categoryExpenses = expenses.filter(expense => 
        expense.category === category.name
      );
      
      const amountSpent = categoryExpenses.reduce((sum, expense) => 
        sum + Number(expense.amount), 0
      );
      
      totalSpentAmount += amountSpent;
      
      // Calculate percentage of budget used
      const budgetAmount = Number(category.budget) || 0;
      const percentage = budgetAmount > 0 ? (amountSpent / budgetAmount) * 100 : 0;
      
      // Calculate angle for donut chart segment
      const totalAngle = budgetAmount > 0 ? (budgetAmount / totalBudgetAmount) * 360 : 0;
      
      // Get icon component and color
      const IconComponent = getCategoryIcon(category.name);
      const color = getCategoryColor(category.name, index);
      
      return {
        id: category.id,
        name: category.name,
        budget: budgetAmount,
        spent: amountSpent,
        percentage,
        angle: totalAngle,
        color,
        IconComponent
      };
    });
    
    // Sort by budget amount (largest first)
    data.sort((a, b) => b.budget - a.budget);
    
    setCategoryData(data);
    setTotalSpent(totalSpentAmount);
  }, [categories, expenses]);
  
  const getDonutSegments = () => {
    if (categoryData.length === 0) return null;
    
    let cumulativeAngle = 0;
    
    return categoryData.map((category, index) => {
      if (category.angle === 0) return null;
      
      const startAngle = cumulativeAngle;
      cumulativeAngle += category.angle;
      const endAngle = cumulativeAngle;
      
      // Calculate SVG arc path
      const x1 = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
      const y1 = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
      const x2 = 50 + 40 * Math.cos((endAngle - 90) * Math.PI / 180);
      const y2 = 50 + 40 * Math.sin((endAngle - 90) * Math.PI / 180);
      
      const largeArcFlag = category.angle > 180 ? 1 : 0;
      
      const pathData = `M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
      
      return (
        <path 
          key={category.id} 
          d={pathData} 
          fill={category.color}
          data-category={category.name}
          className="donut-segment"
          style={{ 
            transition: 'all 0.3s ease',
            transform: 'scale(1)',
            transformOrigin: 'center'
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'scale(1.05)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'scale(1)';
          }}
        />
      );
    });
  };
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };
  
  return (
    <div className="category-budget-chart">
      <div className="chart-header">
        <div className="chart-title-section">
          <h2 className="chart-title">Category Budget Overview</h2>
          <p className="chart-subtitle">{budgetPeriod || 'Current Period'}</p>
        </div>
        <div className="chart-totals">
          <div className="budget-total">
            <span>Total Budget:</span>
            <span className="amount">{formatCurrency(totalBudget)}</span>
          </div>
          <div className="spent-total">
            <span>Total Spent:</span>
            <span className="amount">{formatCurrency(totalSpent)}</span>
          </div>
          <div className="remaining-total">
            <span>Remaining:</span>
            <span className="amount">{formatCurrency(totalBudget - totalSpent)}</span>
          </div>
        </div>
      </div>
      
      <div className="chart-content">
        {categoryData.length === 0 ? (
          <div className="no-data">No budget categories available</div>
        ) : (
          <>
            <div className="donut-chart-container">
              <svg className="donut-chart" viewBox="0 0 100 100">
                {getDonutSegments()}
                <circle cx="50" cy="50" r="25" fill="white" />
                <text x="50" y="45" textAnchor="middle" className="donut-center-text-primary">
                  {Math.round((totalSpent / totalBudget) * 100) || 0}%
                </text>
                <text x="50" y="55" textAnchor="middle" className="donut-center-text-secondary">
                  Used
                </text>
              </svg>
            </div>
            
            <div className="category-list">
              {categoryData.map((category) => (
                <div className="category-item" key={category.id}>
                  <div className="category-color" style={{ backgroundColor: category.color }}></div>
                  <div className="category-icon">
                    {category.IconComponent && <category.IconComponent />}
                  </div>
                  <div className="category-details">
                    <div className="category-name">{category.name}</div>
                    <div className="category-amounts">
                      <span>{formatCurrency(category.spent)}</span>
                      <span className="separator">/</span>
                      <span>{formatCurrency(category.budget)}</span>
                    </div>
                    <div className="progress-container">
                      <div 
                        className="progress-bar" 
                        style={{ 
                          width: `${Math.min(category.percentage, 100)}%`,
                          backgroundColor: category.percentage > 100 ? '#E53E3E' : category.color
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CategoryBudgetChart; 