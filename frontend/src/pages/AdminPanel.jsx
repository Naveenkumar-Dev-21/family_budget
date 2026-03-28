import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaShieldAlt, FaCheck, FaTimes, FaUserFriends } from 'react-icons/fa';
import { motion } from 'framer-motion';

const AdminPanel = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const config = {
        headers: {
          Authorization: `Bearer ${userData?.token}`,
        },
      };
      const { data } = await axios.get('/api/admin/requests', config);
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const config = {
        headers: {
          Authorization: `Bearer ${userData?.token}`,
        },
      };
      await axios.post(`/api/admin/requests/${id}/${action}`, {}, config);
      fetchRequests();
    } catch (err) {
      console.error(err);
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
          <h2><FaShieldAlt /> Admin Control Panel</h2>
          <p>Manage family approvals</p>
        </div>

        <div className="admin-tabs">
          <button className="active">Pending Approvals</button>
          <button>Family Members</button>
        </div>

        <div className="request-list">
          {loading ? (
            <p>Loading requests...</p>
          ) : requests.length > 0 ? (
            requests.map(req => (
              <div key={req._id} className="request-item">
                <div className="request-info">
                  <span>{req.type === 'expense_approval' ? 'Expense Quote' : 'Join Request'}</span>
                  <strong>{req.fromUser.name}</strong>
                  <p>₹{req.data.amount} for {req.data.category}</p>
                </div>
                <div className="request-actions">
                  <button onClick={() => handleAction(req._id, 'approve')} className="btn-circle btn-success-circle" title="Approve">
                    <FaCheck />
                  </button>
                  <button onClick={() => handleAction(req._id, 'reject')} className="btn-circle btn-danger-circle" title="Reject">
                    <FaTimes />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-data">No pending requests to show.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminPanel;
