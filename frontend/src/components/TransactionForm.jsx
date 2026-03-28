import { useState, useEffect, useRef } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
// Optional toast import - comment out if not available
// import { toast } from 'react-hot-toast';

const TransactionForm = ({ transaction, onClose }) => {
  const { addTransaction, updateTransaction } = useTransactions();
  const { getIncomeCategories, getExpenseCategories } = useCategories();
  
  // Add refs to track initial render and form updates
  const initialRender = useRef(true);
  const formUpdated = useRef(false);

  const [formData, setFormData] = useState({
    id: '',
    type: 'expense',
    amount: '',
    description: '',
    date: new Date().toISOString().slice(0, 10),
    categoryId: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);

  const expenseCategories = getExpenseCategories();
  const incomeCategories = getIncomeCategories();
  const categories = formData.type === 'income' ? incomeCategories : expenseCategories;

  // Set initial data if editing
  useEffect(() => {
    if (transaction) {
      setFormData(transaction);
      setIsEditing(true);
    } else if (initialRender.current && categories.length > 0) {
      // Only set initial category on first render if not editing
      setFormData(prev => ({
        ...prev,
        categoryId: categories[0].id
      }));
    }
    initialRender.current = false;
  }, [transaction, categories]);

  // Only update category when type changes, not on every render
  useEffect(() => {
    // Skip on initial render since we handled it above
    if (initialRender.current) return;
    
    const currentCategories = formData.type === 'income' ? incomeCategories : expenseCategories;
    
    if (currentCategories.length > 0) {
      // Check if current categoryId exists in the new category list
      const categoryExists = currentCategories.some(c => 
        (c.id === formData.categoryId) || (c._id === formData.categoryId)
      );
      
      if (!categoryExists) {
        setFormData(prev => ({
          ...prev,
          categoryId: currentCategories[0].id || currentCategories[0]._id
        }));
      }
    }
  }, [formData.type, incomeCategories, expenseCategories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    formUpdated.current = true;
    
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.amount) {
      newErrors.amount = 'Amount is required';
    } else if (isNaN(formData.amount) || Number(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be a positive number';
    }

    if (!formData.description) {
      newErrors.description = 'Description is required';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    // More flexible category check
    const hasCategory = formData.categoryId && formData.categoryId !== '';
    if (!hasCategory) {
      newErrors.categoryId = 'Category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);

    const isValid = validateForm();
    
    if (isValid) {
      try {
        if (isEditing) {
          updateTransaction(formData);
        } else {
          addTransaction(formData);
          // Reset form for new transaction entry
          setFormData({
            id: '',
            type: 'expense',
            amount: '',
            description: '',
            date: new Date().toISOString().slice(0, 10),
            categoryId: expenseCategories.length > 0 ? expenseCategories[0].id : '',
            notes: ''
          });
        }

        // Show success message if toast is available in your app
        // if (toast) {
        //   toast.success(isEditing ? 'Transaction updated!' : 'Transaction added!');
        // }

        if (onClose) {
          onClose();
        }

        setFormSubmitted(false);
      } catch (error) {
        console.error('Transaction error:', error);
        // if (toast) {
        //   toast.error('Error saving transaction');
        // }
      }
    }
  };

  const handleTypeChange = (e) => {
    const newType = e.target.value;
    const newCategories = newType === 'income' ? incomeCategories : expenseCategories;
    
    // Always set a valid category when type changes
    let defaultCategoryId = '';
    if (newCategories.length > 0) {
      defaultCategoryId = newCategories[0].id || newCategories[0]._id;
    }
    
    setFormData({
      ...formData,
      type: newType,
      categoryId: defaultCategoryId,
    });
    
    // Clear any previous category error
    if (errors.categoryId) {
      setErrors(prev => ({
        ...prev,
        categoryId: ''
      }));
    }
  };

  // Log current form state for debugging
  console.log("Current form data:", formData);
  console.log("Available categories:", categories);

  return (
    <div className="card transaction-form-card">
      <div className="card-header">
        <h3>{isEditing ? 'Edit Transaction' : 'Add Transaction'}</h3>
      </div>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Type</label>
          <div className="transaction-type-toggle">
            <div className="transaction-type-option">
              <input
                type="radio"
                id="expense"
                name="type"
                value="expense"
                checked={formData.type === 'expense'}
                onChange={handleTypeChange}
              />
              <label htmlFor="expense">Expense</label>
            </div>
            <div className="transaction-type-option">
              <input
                type="radio"
                id="income"
                name="type"
                value="income"
                checked={formData.type === 'income'}
                onChange={handleTypeChange}
              />
              <label htmlFor="income">Income</label>
            </div>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="amount">Amount</label>
          <input
            type="number"
            id="amount"
            name="amount"
            className={`form-control ${errors.amount && formSubmitted ? 'error' : ''}`}
            value={formData.amount}
            onChange={handleChange}
            step="0.01"
            min="0.01"
            placeholder="0.00"
          />
          {errors.amount && formSubmitted && <div className="error-message">{errors.amount}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <input
            type="text"
            id="description"
            name="description"
            className={`form-control ${errors.description && formSubmitted ? 'error' : ''}`}
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g., Grocery shopping"
          />
          {errors.description && formSubmitted && <div className="error-message">{errors.description}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="date">Date</label>
          <div className="date-input-wrapper">
            <input
              type="date"
              id="date"
              name="date"
              className={`form-control date-input ${errors.date && formSubmitted ? 'error' : ''}`}
              value={formData.date}
              onChange={handleChange}
            />
          </div>
          {errors.date && formSubmitted && <div className="error-message">{errors.date}</div>}
        </div>

        <div className="form-group">
          <label htmlFor="categoryId">Category</label>
          <select
            id="categoryId"
            name="categoryId"
            className={`form-control ${errors.categoryId && formSubmitted ? 'error' : ''}`}
            value={formData.categoryId || ''}
            onChange={handleChange}
            onClick={(e) => e.stopPropagation()}
          >
            {categories.length === 0 ? (
              <option value="">No categories available</option>
            ) : (
              <>
                <option value="">Select a category</option>
                {categories.map((category) => {
                  const categoryId = category.id || category._id;
                  return (
                    <option key={categoryId} value={categoryId}>
                      {category.icon} {category.name}
                    </option>
                  );
                })}
              </>
            )}
          </select>
          {errors.categoryId && formSubmitted && <div className="error-message">{errors.categoryId}</div>}
          {categories.length === 0 && (
            <div className="error-message">Please add categories for this transaction type first</div>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes (Optional)</label>
          <textarea
            id="notes"
            name="notes"
            className="form-control"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Additional details..."
            rows="3"
          ></textarea>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {isEditing ? 'Update' : 'Add'} Transaction
          </button>
          {onClose && (
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default TransactionForm; 