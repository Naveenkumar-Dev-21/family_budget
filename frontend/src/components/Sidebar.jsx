import React from 'react';
import { motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { 
  FaSignOutAlt, 
  FaChartBar, 
  FaPlus, 
  FaList, 
  FaWallet, 
  FaChartLine, 
  FaTags, 
  FaCog, 
  FaUser,
  FaShieldAlt,
  FaFileUpload,
  FaUniversity
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ mobileMenuOpen, setMobileMenuOpen }) => {
  const { currentUser, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to log out', error);
    }
  };

  const closeMobileMenu = () => {
    if (mobileMenuOpen) {
      setMobileMenuOpen(false);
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
        delay: i * 0.05,
        type: 'spring',
        stiffness: 300,
        damping: 25
      } 
    })
  };

  const navLinks = [
    { to: '/', icon: <FaChartBar />, label: 'Dashboard' },
    { to: '/transactions', icon: <FaList />, label: 'Transactions' },
    { to: '/budgets', icon: <FaWallet />, label: 'Budgets' },
    { to: '/reports', icon: <FaChartLine />, label: 'Reports' },
    { to: '/loans', icon: <FaUniversity />, label: 'Loans & EMI' },
    { to: '/bank', icon: <FaFileUpload />, label: 'Bank Statement' },
    { to: '/categories', icon: <FaTags />, label: 'Categories' },
  ];

  if (currentUser?.role === 'admin') {
    navLinks.push({ to: '/admin', icon: <FaShieldAlt />, label: 'Admin Panel' });
  }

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
            <p className="text-xs">{currentUser.email}</p>
          </div>
        </div>
      )}
      
      <nav>
        <ul className="sidebar-nav">
          {navLinks.map((link, i) => (
            <motion.li key={link.to} variants={listItemVariants} custom={i}>
              <NavLink 
                to={link.to} 
                onClick={closeMobileMenu}
                className={({ isActive }) => isActive ? 'active' : ''}
              >
                {link.icon} {link.label}
              </NavLink>
            </motion.li>
          ))}
          
          <motion.li variants={listItemVariants} custom={navLinks.length} className="logout-item">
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