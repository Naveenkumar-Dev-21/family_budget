import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import Dashboard from './components/Dashboard'
import Sidebar from './components/Sidebar'
import TransactionForm from './components/TransactionForm'
import Transactions from './components/Transactions'
import Budgets from './components/Budgets'
import Reports from './components/Reports'
import Categories from './components/Categories'
import Settings from './components/Settings'
import Login from './components/Login'
import Signup from './components/Signup'
import ForgotPassword from './components/ForgotPassword'
import PrivateRoute from './components/PrivateRoute'
import { TransactionsProvider } from './context/TransactionsContext'
import { CategoriesProvider } from './context/CategoriesContext'
import { BudgetsProvider } from './context/BudgetsContext'
import { AuthProvider } from './context/AuthContext'
import { useState } from 'react'
import Logo from './components/Logo'

function AppLayout() {
  const [activeView, setActiveView] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="app-container">
      <header className="header">
        <Logo />
        <button 
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          ☰
        </button>
      </header>
      <div className="main-content">
        <Sidebar 
          activeView={activeView} 
          setActiveView={setActiveView}
          mobileMenuOpen={mobileMenuOpen}
          setMobileMenuOpen={setMobileMenuOpen}
        />
        <main className="content">
          {activeView === 'dashboard' && <Dashboard />}
          {activeView === 'add-transaction' && <TransactionForm />}
          {activeView === 'transactions' && <Transactions />}
          {activeView === 'budgets' && <Budgets />}
          {activeView === 'reports' && <Reports />}
          {activeView === 'categories' && <Categories />}
          {activeView === 'settings' && <Settings />}
        </main>
      </div>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <CategoriesProvider>
          <TransactionsProvider>
            <BudgetsProvider>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route element={<PrivateRoute />}>
                  <Route path="/*" element={<AppLayout />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BudgetsProvider>
          </TransactionsProvider>
        </CategoriesProvider>
      </AuthProvider>
    </Router>
  )
}

export default App
