import { useState, useEffect } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import TransactionList from './TransactionList';
import TransactionForm from './TransactionForm';
import MonthYearPicker from './MonthYearPicker';

const Transactions = () => {
  const { transactions, getTransactionsByMonth } = useTransactions();
  const { getIncomeCategories, getExpenseCategories } = useCategories();
  
  const [currentDate] = useState(new Date());
  const [month, setMonth] = useState(currentDate.getMonth());
  const [year, setYear] = useState(currentDate.getFullYear());
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [filters, setFilters] = useState({
    type: 'all',
    categoryId: 'all',
    sortBy: 'date-desc',
    searchTerm: '',
  });

  // Get all categories for filters
  const incomeCategories = getIncomeCategories();
  const expenseCategories = getExpenseCategories();
  const allCategories = [...incomeCategories, ...expenseCategories];

  useEffect(() => {
    // Filter and sort transactions
    let filtered = getTransactionsByMonth(month, year);

    // Filter by type
    if (filters.type !== 'all') {
      filtered = filtered.filter(t => t.type === filters.type);
    }

    // Filter by category
    if (filters.categoryId !== 'all') {
      filtered = filtered.filter(t => t.categoryId === filters.categoryId);
    }

    // Filter by search term
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(searchLower) || 
        (t.notes && t.notes.toLowerCase().includes(searchLower))
      );
    }

    // Sort transactions
    if (filters.sortBy === 'date-desc') {
      filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (filters.sortBy === 'date-asc') {
      filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (filters.sortBy === 'amount-desc') {
      filtered.sort((a, b) => Number(b.amount) - Number(a.amount));
    } else if (filters.sortBy === 'amount-asc') {
      filtered.sort((a, b) => Number(a.amount) - Number(b.amount));
    } else if (filters.sortBy === 'description') {
      filtered.sort((a, b) => a.description.localeCompare(b.description));
    }

    setFilteredTransactions(filtered);
  }, [month, year, filters, transactions, getTransactionsByMonth]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddTransaction = () => {
    setShowAddForm(true);
    setEditingTransaction(null);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction(transaction);
    setShowAddForm(true);
  };

  const handleFormClose = () => {
    setShowAddForm(false);
    setEditingTransaction(null);
  };

  const handleSearch = (e) => {
    const value = e.target.value;
    setFilters(prev => ({
      ...prev,
      searchTerm: value
    }));
  };

  return (
    <div className="transactions-page">
      <div className="page-header">
        <h2>Transactions</h2>
        <button className="btn btn-primary" onClick={handleAddTransaction}>
          Add Transaction
        </button>
      </div>

      {showAddForm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>{editingTransaction ? 'Edit Transaction' : 'Add Transaction'}</h3>
              <button className="modal-close" onClick={handleFormClose}>✕</button>
            </div>
            <TransactionForm 
              transaction={editingTransaction} 
              onClose={handleFormClose} 
            />
          </div>
        </div>
      )}

      <div className="filters-container card">
        <div className="filters-row">
          <MonthYearPicker 
            month={month} 
            setMonth={setMonth} 
            year={year} 
            setYear={setYear} 
          />

          <div className="filters-group">
            <div className="filter">
              <label htmlFor="type">Type</label>
              <select 
                id="type"
                name="type"
                value={filters.type}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div className="filter">
              <label htmlFor="categoryId">Category</label>
              <select 
                id="categoryId"
                name="categoryId"
                value={filters.categoryId}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="all">All Categories</option>
                {allCategories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter">
              <label htmlFor="sortBy">Sort By</label>
              <select 
                id="sortBy"
                name="sortBy"
                value={filters.sortBy}
                onChange={handleFilterChange}
                className="form-control"
              >
                <option value="date-desc">Date (Newest First)</option>
                <option value="date-asc">Date (Oldest First)</option>
                <option value="amount-desc">Amount (Highest First)</option>
                <option value="amount-asc">Amount (Lowest First)</option>
                <option value="description">Description (A-Z)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="search-container">
          <input
            type="text"
            placeholder="Search transactions..."
            value={filters.searchTerm}
            onChange={handleSearch}
            className="form-control search-input"
          />
        </div>
      </div>

      <div className="card">
        <TransactionList 
          transactions={filteredTransactions} 
          onEdit={handleEditTransaction}
        />
      </div>
    </div>
  );
};

export default Transactions; 