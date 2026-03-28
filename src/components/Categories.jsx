import { useState } from 'react';
import { useCategories } from '../context/CategoriesContext';

const Categories = () => {
  const { 
    categories, 
    addCategory, 
    updateCategory, 
    deleteCategory, 
    getIncomeCategories, 
    getExpenseCategories 
  } = useCategories();

  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    type: 'expense',
    color: '#4361ee',
    icon: '📝'
  });
  const [activeTab, setActiveTab] = useState('expense');
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState({});

  const iconOptions = [
    '💰', '💵', '💸', '💳', '💹', '📊', '📈', '📉', '🏦', '🏠',
    '🚗', '✈️', '🍔', '🛒', '👕', '💊', '🏥', '📚', '🎓', '🎬',
    '🎭', '🎮', '🎯', '🎲', '🎧', '📱', '💻', '⌚', '🖨️', '📷',
    '🎁', '🏆', '🏅', '🎖️', '🏃', '🚴', '🏋️', '⚽', '🎾', '🎿',
    '🛠️', '🔧', '🧰', '🧹', '💡', '📝', '🔔', '🔑', '📬', '📦',
    '👶', '🐾', '🎀', '🤲', '🔒', '🏛️', '💇', '💆', '🛌', '🧘',
    '🚿', '🛀', '🧹', '🧺', '🧼', '🍽️', '🍹', '🍷', '🍺', '🧃',
    '🥂', '🌮', '🌯', '🍣', '🍕', '🍟', '🍗', '🍖', '🌭', '🍔',
    '🥗', '🥪', '🍦', '🧁', '🍰', '🍿', '🧀', '🥓', '🥩', '🍞',
    '🧠', '👁️', '🦷', '🦾', '🖥️', '⌨️', '🖱️', '🔌', '💿', '📸'
  ];

  const colorOptions = [
    '#4361ee', '#3a0ca3', '#7209b7', '#f72585', '#4cc9f0',
    '#480ca8', '#4895ef', '#560bad', '#b5179e', '#f8961e',
    '#06d6a0', '#118ab2', '#073b4c', '#14213d', '#e63946',
    '#fb8500', '#023047', '#219ebc', '#f07167', '#ff5a5f'
  ];

  const incomeCategories = getIncomeCategories();
  const expenseCategories = getExpenseCategories();

  const handleOpenModal = (category = null) => {
    if (category) {
      setFormData({ ...category });
      setIsEditing(true);
    } else {
      setFormData({
        id: '',
        name: '',
        type: activeTab,
        color: '#4361ee',
        icon: '📝'
      });
      setIsEditing(false);
    }
    setErrors({});
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when field is edited
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Category name is required';
    }

    if (!formData.icon) {
      newErrors.icon = 'Icon is required';
    }

    if (!formData.color) {
      newErrors.color = 'Color is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (isEditing) {
      updateCategory(formData);
    } else {
      addCategory(formData);
    }

    setModalOpen(false);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this category?')) {
      deleteCategory(id);
    }
  };

  return (
    <div className="categories-page">
      <div className="page-header">
        <h2>Categories</h2>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          Add Category
        </button>
      </div>

      <div className="categories-tabs">
        <button
          className={`tab-btn ${activeTab === 'expense' ? 'active' : ''}`}
          onClick={() => handleTabChange('expense')}
        >
          Expenses
        </button>
        <button
          className={`tab-btn ${activeTab === 'income' ? 'active' : ''}`}
          onClick={() => handleTabChange('income')}
        >
          Income
        </button>
      </div>

      <div className="categories-grid">
        {(activeTab === 'expense' ? expenseCategories : incomeCategories).map(category => (
          <div className="card category-card" key={category.id}>
            <div 
              className="category-color-indicator" 
              style={{ backgroundColor: category.color }}
            ></div>
            <div className="category-details">
              <div className="category-icon-display" style={{ backgroundColor: `${category.color}30` }}>
                <span className="category-icon">{category.icon}</span>
              </div>
              <h3 className="category-name">{category.name}</h3>
            </div>
            <div className="category-actions">
              <button 
                className="btn-edit" 
                onClick={() => handleOpenModal(category)}
              >
                ✎
              </button>
              <button 
                className="btn-delete" 
                onClick={() => handleDelete(category.id)}
              >
                🗑
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{isEditing ? 'Edit Category' : 'Add Category'}</h3>
              <button className="modal-close" onClick={handleCloseModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="name">Category Name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={`form-control ${errors.name ? 'error' : ''}`}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g., Groceries"
                />
                {errors.name && <div className="error-message">{errors.name}</div>}
              </div>

              {!isEditing && (
                <div className="form-group">
                  <label>Type</label>
                  <div className="transaction-type-toggle">
                    <div className="transaction-type-option">
                      <input
                        type="radio"
                        id="expense-type"
                        name="type"
                        value="expense"
                        checked={formData.type === 'expense'}
                        onChange={handleChange}
                      />
                      <label htmlFor="expense-type">Expense</label>
                    </div>
                    <div className="transaction-type-option">
                      <input
                        type="radio"
                        id="income-type"
                        name="type"
                        value="income"
                        checked={formData.type === 'income'}
                        onChange={handleChange}
                      />
                      <label htmlFor="income-type">Income</label>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Icon</label>
                <div className="icon-picker">
                  {iconOptions.map(icon => (
                    <button
                      key={icon}
                      type="button"
                      className={`icon-option ${formData.icon === icon ? 'selected' : ''}`}
                      onClick={() => setFormData(prev => ({ ...prev, icon }))}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
                {errors.icon && <div className="error-message">{errors.icon}</div>}
              </div>

              <div className="form-group">
                <label>Color</label>
                <div className="color-picker">
                  {colorOptions.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`color-option ${formData.color === color ? 'selected' : ''}`}
                      style={{ backgroundColor: color }}
                      onClick={() => setFormData(prev => ({ ...prev, color }))}
                    >
                      {formData.color === color && '✓'}
                    </button>
                  ))}
                </div>
                {errors.color && <div className="error-message">{errors.color}</div>}
              </div>

              <div className="form-group">
                <label>Preview</label>
                <div className="category-preview">
                  <div 
                    className="preview-icon" 
                    style={{ backgroundColor: `${formData.color}30` }}
                  >
                    <span>{formData.icon}</span>
                  </div>
                  <div className="preview-details">
                    <div 
                      className="preview-name"
                      style={{ color: formData.color }}
                    >
                      {formData.name || 'Category Name'}
                    </div>
                    <div className="preview-type">
                      {formData.type === 'expense' ? 'Expense' : 'Income'} Category
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {isEditing ? 'Update' : 'Create'} Category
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

export default Categories; 