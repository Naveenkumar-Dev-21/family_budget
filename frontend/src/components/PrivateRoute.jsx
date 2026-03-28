import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const PrivateRoute = () => {
  const { currentUser, loading } = useAuth();
  
  useEffect(() => {
    console.log('PrivateRoute: currentUser state:', currentUser);
    console.log('PrivateRoute: loading state:', loading);
  }, [currentUser, loading]);

  if (loading) {
    console.log('PrivateRoute: Still loading...');
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  console.log('PrivateRoute: Rendering decision -', currentUser ? 'Authenticated' : 'Not authenticated');
  return currentUser ? <Outlet /> : <Navigate to="/login" />;
};

export default PrivateRoute; 