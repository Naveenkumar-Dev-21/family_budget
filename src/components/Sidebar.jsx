import React from 'react';
import { motion } from 'framer-motion';
import { FaSignOutAlt, FaChartBar, FaPlus, FaList, FaWallet, FaChartLine, FaTags, FaCog, FaUser } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ activeView, setActiveView, mobileMenuOpen, setMobileMenuOpen }) => {
  const { currentUser, logout } = useAuth();

  const handleNavigation = (view) => {
    setActiveView(view);
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const sidebarVariants = {
    hidden: { x: -250 },
    visible: { x: 0, transition: { type: 'spring', stiffness: 300, damping: 30 } }
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i) => ({ 
      opacity: 1, 
      x: 0, 
      transition: { 
        delay: i * 0.1,
        type: 'spring',
        stiffness: 300,
        damping: 25
      } 
    })
  };
  
  return (
    <motion.aside 
      className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}
      initial="hidden"
      animate="visible"
      variants={sidebarVariants}
    >
      {currentUser && (
        <div className="user-profile">
          <div className="user-avatar" style={{
            background: `linear-gradient(135deg, var(--primary-color), var(--secondary-color))`
          }}>
            {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : <FaUser />}
          </div>
          <div className="user-info">
            <h3>{currentUser.name}</h3>
            <p>{currentUser.email}</p>
          </div>
        </div>
      )}
      
      <nav>
        <ul className="sidebar-nav">
          <motion.li variants={listItemVariants} custom={0}>
            <button
              className={activeView === 'dashboard' ? 'active' : ''}
              onClick={() => handleNavigation('dashboard')}
            >
              <FaChartBar /> Dashboard
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={1}>
            <button
              className={activeView === 'add-transaction' ? 'active' : ''}
              onClick={() => handleNavigation('add-transaction')}
            >
              <FaPlus /> Add Transaction
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={2}>
            <button
              className={activeView === 'transactions' ? 'active' : ''}
              onClick={() => handleNavigation('transactions')}
            >
              <FaList /> Transactions
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={3}>
            <button
              className={activeView === 'budgets' ? 'active' : ''}
              onClick={() => handleNavigation('budgets')}
            >
              <FaWallet /> Budgets
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={4}>
            <button
              className={activeView === 'reports' ? 'active' : ''}
              onClick={() => handleNavigation('reports')}
            >
              <FaChartLine /> Reports
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={5}>
            <button
              className={activeView === 'categories' ? 'active' : ''}
              onClick={() => handleNavigation('categories')}
            >
              <FaTags /> Categories
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={6}>
            <button
              className={activeView === 'settings' ? 'active' : ''}
              onClick={() => handleNavigation('settings')}
            >
              <FaCog /> Settings
            </button>
          </motion.li>
          <motion.li variants={listItemVariants} custom={7} className="logout-item">
            <button onClick={handleLogout} className="logout-button">
              <FaSignOutAlt /> Logout
            </button>
          </motion.li>
        </ul>
      </nav>
    </motion.aside>
  );
};

export default Sidebar; 