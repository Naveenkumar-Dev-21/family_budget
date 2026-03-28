import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { TransactionsProvider } from './context/TransactionsContext';
import { CategoriesProvider } from './context/CategoriesContext';
import { BudgetsProvider } from './context/BudgetsContext';

// Components (Restored from old UI)
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import Reports from './components/Reports';
import Budgets from './components/Budgets';
import Login from './components/Login';
import Register from './components/Signup'; // signup.jsx is used for register
import Sidebar from './components/Sidebar';
import Header from './components/Logo'; // Logo.jsx seems to be the header/logo area

// New Modular Features
import BankStatement from './pages/BankStatement'; 
import AdminPanel from './pages/AdminPanel';
import Loans from './pages/Loans';

import './App.css';
import './index.css';

function App() {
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
  const { currentUser, loading } = useAuth();

  if (loading) return <div className="loading-spinner"></div>;

  if (!currentUser) {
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
      <div className="main-content">
        <Sidebar />
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/budgets" element={<Budgets />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/loans" element={<Loans />} />
            <Route path="/bank" element={<BankStatement />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;