import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUniversity, FaPlus, FaCalendarAlt, FaHistory } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Loans = () => {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLoans();
  }, []);

  const fetchLoans = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const config = {
        headers: {
          Authorization: `Bearer ${userData?.token}`,
        },
      };
      const { data } = await axios.get('/api/loans', config);
      setLoans(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="card glass-morphism">
        <div className="card-header-main">
          <h2><FaUniversity /> Loans & EMI Tracking</h2>
          <button className="btn-premium"><FaPlus /> Add Loan</button>
        </div>

        <div className="loan-stats-grid">
          <div className="stat-box">
            <span>Active Loans</span>
            <strong>{loans.length}</strong>
          </div>
          <div className="stat-box">
            <span>Total EMI/mo</span>
            <strong>₹0</strong>
          </div>
        </div>

        <div className="loan-list">
          {loading ? (
            <p>Loading loans...</p>
          ) : loans.length > 0 ? (
            loans.map(loan => (
              <div key={loan._id} className="loan-item">
                <div className="loan-info">
                  <h3>{loan.bankName}</h3>
                  <p>{loan.loanType}</p>
                </div>
                <div className="loan-amount">
                  <strong>₹{loan.totalAmount}</strong>
                  <span>EMI: ₹{loan.emiAmount}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="no-data-state">
              <FaHistory size={48} opacity={0.3} />
              <p>No active loans found. Start by adding one!</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Loans;
