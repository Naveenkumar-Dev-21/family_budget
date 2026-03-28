import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TransactionsProvider } from './context/TransactionsContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { BudgetsProvider } from './context/BudgetsContext';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Reports from './pages/Reports';
import Budget from './pages/Budget';
import Login from './pages/Login';
import Register from './pages/Register';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import './App.css';

// Import styles
import { 
  applyDonutChartStyles, 
  applyBudgetPlannerStyles, 
  applyTransactionListStyles 
} from './assets/utils/styleUtils';

function App() {
  // Apply styles
  useEffect(() => {
    applyDonutChartStyles();
    applyBudgetPlannerStyles();
    applyTransactionListStyles();
  }, []);

  return (
    <AuthProvider>
      <TransactionsProvider>
        <CategoriesProvider>
          <BudgetsProvider>
            <Router>
              <AppContent />
            </Router>
          </BudgetsProvider>
        </CategoriesProvider>
      </TransactionsProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="auth-container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header />
      <div className="main-content">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App; 