import { useState } from 'react';
import { useTransactions } from '../context/TransactionsContext';
import { useCategories } from '../context/CategoriesContext';
import { useBudgets } from '../context/BudgetsContext';

const Settings = () => {
  const { transactions } = useTransactions();
  const { categories } = useCategories();
  const { budgets } = useBudgets();
  
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [showExportSuccess, setShowExportSuccess] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importData, setImportData] = useState('');
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);

  const handleExportData = () => {
    const data = {
      transactions, 
      categories, 
      budgets,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    // Create a Blob with the data
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    
    // Create a link to download the file
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `family-budget-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    
    // Clean up
    URL.revokeObjectURL(url);
    setShowExportSuccess(true);
    setTimeout(() => setShowExportSuccess(false), 3000);
  };

  const handleImportModalOpen = () => {
    setShowImportModal(true);
    setImportData('');
    setImportError('');
    setImportSuccess(false);
  };

  const handleImportModalClose = () => {
    setShowImportModal(false);
  };

  const handleImportDataChange = (e) => {
    setImportData(e.target.value);
    setImportError('');
  };

  const handleImportData = () => {
    try {
      if (!importData.trim()) {
        setImportError('Please paste backup data to import');
        return;
      }

      const parsedData = JSON.parse(importData);
      
      // Basic validation
      if (!parsedData.transactions || !parsedData.categories || !parsedData.budgets) {
        setImportError('Invalid backup data format');
        return;
      }

      // Store the imported data in localStorage
      localStorage.setItem('transactions', JSON.stringify(parsedData.transactions));
      localStorage.setItem('categories', JSON.stringify(parsedData.categories));
      localStorage.setItem('budgets', JSON.stringify(parsedData.budgets));
      
      setImportSuccess(true);
      setTimeout(() => {
        setShowImportModal(false);
        window.location.reload(); // Reload the app to apply imported data
      }, 2000);
    } catch (err) {
      setImportError('Error parsing imported data. Please ensure it\'s valid JSON.');
      console.error(err);
    }
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImportData(event.target?.result);
    };
    reader.readAsText(file);
  };

  const handleResetData = () => {
    if (!showConfirmReset) {
      setShowConfirmReset(true);
      return;
    }

    // Clear all application data
    localStorage.removeItem('transactions');
    localStorage.removeItem('categories');
    localStorage.removeItem('budgets');
    
    // Reload the application to apply changes
    window.location.reload();
  };

  const cancelReset = () => {
    setShowConfirmReset(false);
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <h2>Settings</h2>
      </div>

      <div className="card settings-card">
        <div className="card-header">
          <h3>Data Management</h3>
        </div>
        <div className="settings-section">
          <div className="settings-item">
            <div className="settings-info">
              <h4>Export Data</h4>
              <p>Save a backup of all your budget data</p>
            </div>
            <button className="btn btn-primary" onClick={handleExportData}>
              Export
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-info">
              <h4>Import Data</h4>
              <p>Restore your data from a backup file</p>
            </div>
            <button className="btn" onClick={handleImportModalOpen}>
              Import
            </button>
          </div>

          <div className="settings-item">
            <div className="settings-info">
              <h4>Reset All Data</h4>
              <p className="warning-text">This will permanently delete all your data</p>
            </div>
            {showConfirmReset ? (
              <div className="confirm-buttons">
                <button className="btn btn-danger" onClick={handleResetData}>
                  Confirm Reset
                </button>
                <button className="btn" onClick={cancelReset}>
                  Cancel
                </button>
              </div>
            ) : (
              <button className="btn btn-danger" onClick={handleResetData}>
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      

      {showExportSuccess && (
        <div className="success-message">
          <div className="success-content">
            <span>✓</span> Data exported successfully
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Import Data</h3>
              <button className="modal-close" onClick={handleImportModalClose}>✕</button>
            </div>
            <div className="import-content">
              <div className="file-upload">
                <label htmlFor="import-file" className="file-label">
                  Select backup file
                </label>
                <input 
                  type="file" 
                  id="import-file"
                  accept=".json" 
                  onChange={handleImportFile}
                  className="file-input"
                />
              </div>
              <p className="or-divider">OR</p>
              <div className="form-group">
                <label htmlFor="import-data">Paste JSON backup data</label>
                <textarea
                  id="import-data"
                  className="form-control"
                  rows="8"
                  value={importData}
                  onChange={handleImportDataChange}
                  placeholder="Paste your backup data here..."
                ></textarea>
                {importError && <div className="error-message">{importError}</div>}
              </div>
              
              <div className="modal-actions">
                <button 
                  className="btn btn-primary" 
                  onClick={handleImportData}
                  disabled={!importData.trim()}
                >
                  Import Data
                </button>
                <button className="btn" onClick={handleImportModalClose}>
                  Cancel
                </button>
              </div>
              
              {importSuccess && (
                <div className="success-message">
                  Data imported successfully! Reloading...
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings; 