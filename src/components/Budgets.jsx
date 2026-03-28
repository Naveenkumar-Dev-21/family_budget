import { useState, useEffect } from 'react';
import { useBudgets } from '../context/BudgetsContext';
import { useCategories } from '../context/CategoriesContext';
import { useTransactions } from '../context/TransactionsContext';
import MonthYearPicker from './MonthYearPicker';
import { getCategoryIcon, getCategoryColor } from '../assets/utils/categoryIcons';

const Budgets = () => {
  const { 
    budgets, 
    addBudget, 
    updateBudget, 
    deleteBudget, 
    getBudgetsByMonth, 
    calculateBudgetStatus 
  } = useBudgets();
  
  const { getExpenseCategories, getCategoryById } = useCategories();
  const { getExpensesByCategory } = useTransactions();

  const [currentDate] = useState(new Date());
  const [month, setMonth] = useState(currentDate.getMonth());
  const [year, setYear] = useState(currentDate.getFullYear());
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    categoryId: '',
    amount: '',
    month,
    year,
    notes: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [budgetStatuses, setBudgetStatuses] = useState([]);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedCategoryBudget, setSelectedCategoryBudget] = useState(null);

  useEffect(() => {
    const expenseCategories = getExpenseCategories();
    const monthBudgets = getBudgetsByMonth(month, year);
    
    // Get all budgets for the current month
    const statuses = [];
    
    // Calculate which categories have budgets already set
    const budgetedCategoryIds = monthBudgets.map(budget => budget.categoryId);
    
    // Filter out categories that already have a budget
    const availableCats = expenseCategories.filter(
      category => !budgetedCategoryIds.includes(category.id || category._id)
    );
    
    setAvailableCategories(availableCats);
    setAllCategories(expenseCategories);
    
    // Get budget statuses for all budgeted categories
    monthBudgets.forEach(budget => {
      const status = calculateBudgetStatus(budget.categoryId, month, year);
      if (status) {
        statuses.push(status);
      }
    });
    
    setBudgetStatuses(statuses);
    
    // Reset selected category when month/year changes
    setSelectedCategory(null);
    setSelectedCategoryBudget(null);
  }, [month, year, budgets, getExpenseCategories, getBudgetsByMonth, calculateBudgetStatus]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };

  const handleCategorySelect = (categoryId) => {
    const category = allCategories.find(cat => (cat.id || cat._id) === categoryId);
    setSelectedCategory(category);
    
    // Find budget for this category if it exists
    const budgetStatus = budgetStatuses.find(status => status.categoryId === categoryId);
    setSelectedCategoryBudget(budgetStatus);
  };

  const handleOpenModal = (budget = null) => {
    if (budget) {
      setFormData({
        id: budget.id,
        categoryId: budget.categoryId,
        amount: budget.amount,
        month,
        year,
        notes: budget.notes || ''
      });
      setIsEditing(true);
    } else {
      // If a category is selected, pre-fill the form with that category
      const initialCategoryId = selectedCategory ? 
        (selectedCategory.id || selectedCategory._id) : 
        (availableCategories.length > 0 ? (availableCategories[0].id || availableCategories[0]._id) : '');
      
      setFormData({
        id: '',
        categoryId: initialCategoryId,
        amount: '',
        month,
        year,
        notes: ''
      });
      setIsEditing(false);
    }
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const budgetData = {
      ...formData,
      amount: Number(formData.amount)
    };
    
    if (isEditing) {
      updateBudget(budgetData);
    } else {
      addBudget(budgetData);
    }
    
    setModalOpen(false);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this budget?')) {
      deleteBudget(id);
      
      // If we deleted the selected category's budget, reset the selection
      if (selectedCategoryBudget && selectedCategoryBudget.budgetId === id) {
        setSelectedCategoryBudget(null);
      }
    }
  };

  const getProgressBarClass = (status) => {
    if (status === 'exceeded') return 'exceeded';
    if (status === 'critical') return 'critical';
    if (status === 'warning') return 'warning';
    if (status === 'attention') return 'attention';
    return 'good';
  };

  // Function to render category icon using React Icons
  const renderCategoryIcon = (category) => {
    if (!category) return null;
    
    // Get appropriate icon component based on category name
    const IconComponent = getCategoryIcon(category.name);
    const color = category.color || getCategoryColor(category.name);
    
    // Return the icon component with proper styling
    return (
      <div className="category-icon" style={{ backgroundColor: color }}>
        {IconComponent ? <IconComponent /> : (category.icon || '📊')}
      </div>
    );
  };

  return (
    <div className="budgets-page">
      <div className="page-header">
        <h2>Budget Planner</h2>
        <div className="header-actions">
          <MonthYearPicker
            month={month}
            setMonth={setMonth}
            year={year}
            setYear={setYear}
          />
          
          <button className="btn btn-primary" onClick={() => handleOpenModal()}>
            {budgetStatuses.length > 0 ? 'Set New Budget' : 'Set Your First Budget'}
          </button>
        </div>
      </div>

      <div className="budget-layout">
        {/* Category Selection Panel */}
        <div className="categories-panel">
          <h3>Categories</h3>
          <div className="categories-list">
            {allCategories.map((category) => {
              const categoryId = category.id || category._id;
              const hasBudget = budgetStatuses.some(status => status.categoryId === categoryId);
              const isSelected = selectedCategory && (selectedCategory.id || selectedCategory._id) === categoryId;
              
              return (
                <div 
                  key={categoryId}
                  className={`category-selector ${hasBudget ? 'has-budget' : ''} ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleCategorySelect(categoryId)}
                >
                  {renderCategoryIcon(category)}
                  <span className="category-name">{category.name}</span>
                  {hasBudget && <span className="budget-indicator">💰</span>}
                </div>
              );
            })}
          </div>
        </div>

        {/* Budget Details Panel */}
        <div className="budget-details-panel">
          {selectedCategory ? (
            <div className="selected-category-details">
              <div className="category-header">
                <div className="category-identity">
                  {renderCategoryIcon(selectedCategory)}
                  <h3>{selectedCategory.name}</h3>
                </div>
                
                {selectedCategoryBudget ? (
                  <div className="budget-actions">
                    <button 
                      className="btn-edit" 
                      onClick={() => {
                        const budget = budgets.find(b => b.id === selectedCategoryBudget.budgetId);
                        handleOpenModal(budget);
                      }}
                      aria-label="Edit budget"
                    >
                      ✏️ Edit
                    </button>
                    <button 
                      className="btn-delete" 
                      onClick={() => handleDelete(selectedCategoryBudget.budgetId)}
                      aria-label="Delete budget"
                    >
                      🗑️ Delete
                    </button>
                  </div>
                ) : (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleOpenModal()}
                  >
                    Set Budget
                  </button>
                )}
              </div>
              
              {selectedCategoryBudget ? (
                <div className="budget-details">
                  <div className="budget-card">
                    <div className="budget-progress">
                      <div className="budget-progress-visual">
                        <div className="circular-progress-container">
                          <svg className="circular-progress-svg" viewBox="0 0 100 100">
                            {/* Background circle */}
                            <circle 
                              className="circular-progress-background"
                              cx="50" 
                              cy="50" 
                              r="45" 
                              fill="none" 
                              stroke="#e2e8f0" 
                              strokeWidth="10"
                            />
                            {/* Progress circle */}
                            <circle 
                              className={`circular-progress-value ${getProgressBarClass(selectedCategoryBudget.status)}`}
                              cx="50" 
                              cy="50" 
                              r="45" 
                              fill="none" 
                              stroke={selectedCategory.color || getCategoryColor(selectedCategory.name)} 
                              strokeWidth="10"
                              strokeDasharray={`${Math.min(selectedCategoryBudget.percentage, 100) * 2.83} 283`}
                              strokeLinecap="round"
                              transform="rotate(-90 50 50)"
                            />
                            {/* Percentage text */}
                            <text 
                              x="50" 
                              y="50" 
                              textAnchor="middle" 
                              dy=".3em" 
                              className="circular-progress-text"
                            >
                              {Math.round(selectedCategoryBudget.percentage)}%
                            </text>
                          </svg>
                        </div>
                      </div>
                      
                      <div className="budget-amounts-detail">
                        <div className="budget-amount-item">
                          <span className="amount-label">Budget:</span>
                          <span className="amount-value budget-value">
                            {formatCurrency(selectedCategoryBudget.budgetAmount)}
                          </span>
                        </div>
                        <div className="budget-amount-item">
                          <span className="amount-label">Spent:</span>
                          <span className="amount-value spent-value">
                            {formatCurrency(selectedCategoryBudget.spent)}
                          </span>
                        </div>
                        <div className="budget-amount-item">
                          <span className="amount-label">Remaining:</span>
                          <span className={`amount-value remaining-value ${selectedCategoryBudget.remaining < 0 ? 'negative' : ''}`}>
                            {formatCurrency(selectedCategoryBudget.remaining)}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Budget note if available */}
                    {budgets.find(b => b.id === selectedCategoryBudget.budgetId)?.notes && (
                      <div className="budget-notes">
                        <h4>Notes:</h4>
                        <p>{budgets.find(b => b.id === selectedCategoryBudget.budgetId).notes}</p>
                      </div>
                    )}
                    
                    {/* Budget status message */}
                    <div className={`budget-status-message ${selectedCategoryBudget.status}`}>
                      {selectedCategoryBudget.status === 'exceeded' && (
                        <p>⚠️ You have exceeded your budget for this category!</p>
                      )}
                      {selectedCategoryBudget.status === 'critical' && (
                        <p>⚠️ You're at over 90% of your budget for this category!</p>
                      )}
                      {selectedCategoryBudget.status === 'warning' && (
                        <p>⚠️ You're approaching your budget limit for this category.</p>
                      )}
                      {selectedCategoryBudget.status === 'attention' && (
                        <p>📊 You've used more than half of your budget for this category.</p>
                      )}
                      {selectedCategoryBudget.status === 'good' && (
                        <p>✅ Your spending is within budget for this category.</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="no-budget-message">
                  <p>No budget set for {selectedCategory.name} this month.</p>
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleOpenModal()}
                  >
                    Set Budget for {selectedCategory.name}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="no-selection-message">
              <div className="empty-state-icon">📊</div>
              <h3>Select a Category</h3>
              <p>Choose a category from the left panel to view or set its budget</p>
            </div>
          )}
        </div>
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{isEditing ? 'Edit Budget' : 'Set New Budget'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="categoryId">Category</label>
                {isEditing ? (
                  <div className="category-display">
                    <span className="category-icon-container">
                      {renderCategoryIcon(getCategoryById(formData.categoryId))}
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      value={getCategoryById(formData.categoryId)?.name || ''}
                      disabled
                    />
                  </div>
                ) : (
                  <div className="category-selection-container">
                    <select
                      id="categoryId"
                      name="categoryId"
                      className="form-control"
                      value={formData.categoryId}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select a category</option>
                      {allCategories.map(category => {
                        const categoryId = category.id || category._id;
                        const hasBudget = budgetStatuses.some(status => status.categoryId === categoryId);
                        
                        // Don't exclude categories that already have budgets
                        return (
                          <option key={categoryId} value={categoryId}>
                            {category.name} {hasBudget ? '(Update existing)' : ''}
                          </option>
                        );
                      })}
                    </select>
                    {formData.categoryId && (
                      <div className="selected-category-preview">
                        {renderCategoryIcon(getCategoryById(formData.categoryId))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="form-group">
                <label htmlFor="amount">Budget Amount</label>
                <input
                  id="amount"
                  name="amount"
                  type="number"
                  className="form-control"
                  value={formData.amount}
                  onChange={handleChange}
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="notes">Notes (Optional)</label>
                <textarea
                  id="notes"
                  name="notes"
                  className="form-control"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Budget notes..."
                  rows="3"
                ></textarea>
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update' : 'Create'} Budget
                </button>
                <button type="button" className="btn" onClick={handleCloseModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets; 