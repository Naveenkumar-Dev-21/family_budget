import React, { useState } from 'react';
import axios from 'axios';
import { FaCloudUploadAlt, FaFileCsv, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';
import { motion } from 'framer-motion';

const BankStatement = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setError(null);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a file first.');
      return;
    }

    const formData = new FormData();
    formData.append('statement', file);

    setLoading(true);
    setError(null);

    try {
      const userData = JSON.parse(localStorage.getItem('userData'));
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userData?.token}`,
        },
      };

      const { data } = await axios.post('/api/bank/upload', formData, config);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error uploading file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      className="page-container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="card glass-morphism">
        <div className="card-header-main">
          <h2><FaCloudUploadAlt /> Bank Statement Upload</h2>
          <p>Support for CSV and PDF</p>
        </div>
        
        <form onSubmit={handleUpload} className="upload-form">
          <div className="file-drop-zone">
            <input 
              type="file" 
              onChange={handleFileChange} 
              id="fileInput" 
              accept=".csv,.pdf"
            />
            <label htmlFor="fileInput">
              <FaFileCsv size={64} style={{ color: 'var(--primary-color)', opacity: 0.8 }} />
              <p>{file ? file.name : 'Click or Drag to Upload CSV/PDF'}</p>
              <span>Maximum file size: 10MB</span>
            </label>
          </div>
          
          <button 
            type="submit" 
            className="btn-premium"
            disabled={loading || !file}
          >
            {loading ? 'Processing...' : 'Upload & Categorize'}
          </button>
        </form>

        {error && (
          <div className="error-alert">
            <FaExclamationTriangle /> {error}
          </div>
        )}

        {result && (
          <div className="success-alert">
            <FaCheckCircle /> Successfully processed {result.count} transactions.
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default BankStatement;
