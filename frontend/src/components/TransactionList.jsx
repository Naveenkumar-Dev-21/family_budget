import { useState } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';

const TransactionList = ({ transactions, onEdit }) => {
  const { deleteTransaction } = useTransactions();
  const { getCategoryById } = useCategories();
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
      notation: 'standard'
    }).format(amount);
  };

  const handleDelete = (id) => {
    deleteTransaction(id);
  };

  return (
    <div className="transaction-list">
      {transactions.length === 0 ? (
        <p className="no-data">No transactions found</p>
      ) : (
        <table className="transactions-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>Category</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => {
              const category = getCategoryById(transaction.categoryId);
              return (
                <tr key={transaction.id || transaction._id} className={transaction.type}>
                  <td className="date-cell">{formatDate(transaction.date)}</td>
                  <td className="description-cell">
                    <div className="transaction-description">
                      {category && <span className="category-icon">{category.icon}</span>}
                      <span>{transaction.description}</span>
                    </div>
                    {transaction.notes && (
                      <div className="transaction-notes">{transaction.notes}</div>
                    )}
                  </td>
                  <td className="category-cell">
                    {category ? category.name : 'Uncategorized'}
                  </td>
                  <td className={`amount-cell ${transaction.type}`}>
                    {transaction.type === 'income' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </td>
                  <td className="actions-cell">
                    <div className="transaction-actions">
                      <button
                        className="btn-edit"
                        onClick={() => onEdit(transaction)}
                        aria-label="Edit transaction"
                      >
                        ✎
                      </button>
                      <button
                        className="btn-delete always-visible"
                        onClick={() => handleDelete(transaction.id || transaction._id)}
                        aria-label="Delete transaction"
                      >
                        🗑
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default TransactionList; 