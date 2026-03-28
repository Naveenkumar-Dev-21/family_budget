import { createContext, useContext, useEffect, useState } from 'react';
import { login as loginService, register as registerService, getUserProfile, updateUserProfile, googleSignIn as googleSignInService, forgotPassword as forgotPasswordService } from '../api/authService';
import { initializeDefaultCategories } from '../api/dataService';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user data from localStorage on initial render
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (userData) {
      // Ensure user data has required fields
      if (!userData.name && userData.email) {
        // If name is missing but we have email, create a name from email
        userData.name = userData.email.split('@')[0];
      }
      setCurrentUser(userData);
    }
    setLoading(false);
  }, []);

  // Clear error when component mounts or unmounts
  useEffect(() => {
    return () => {
      setError(null);
    };
  }, []);

  // Signup function
  const signup = async (name, email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the register service to create account in database
      const userData = await registerService(name, email, password);
      
      // Don't automatically log in the user after signup
      // User needs to login separately for better security flow
      console.log('User account created successfully:', userData.email);
      
      setLoading(false);
      return { success: true, message: 'Account created successfully' };
    } catch (err) {
      setError(err.message || 'Failed to register');
      setLoading(false);
      throw err;
    }
  };

  // Login function
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the login service
      const userData = await loginService(email, password);
      
      // Save user data to localStorage
      localStorage.setItem('userData', JSON.stringify(userData));
      
      // Update state
      setCurrentUser(userData);
      
      // Initialize default categories for the user if they don't exist
      await initializeDefaultCategories();
      
      setLoading(false);
      return userData;
    } catch (err) {
      setError(err.message || 'Failed to login');
      setLoading(false);
      throw err;
    }
  };

  // Logout function
  const logout = () => {
    // Remove user data from localStorage
    localStorage.removeItem('userData');
    
    // Update state
    setCurrentUser(null);
  };

  // Get user data
  const getUserData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const userData = await getUserProfile();
      setLoading(false);
      return userData;
    } catch (err) {
      setError(err.message || 'Failed to get user data');
      setLoading(false);
      throw err;
    }
  };

  // Update user
  const updateUser = async (userData) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the update service
      const updatedUserData = await updateUserProfile(userData);
      
      // Update localStorage
      localStorage.setItem('userData', JSON.stringify(updatedUserData));
      
      // Update state
      setCurrentUser(updatedUserData);
      setLoading(false);
      return updatedUserData;
    } catch (err) {
      setError(err.message || 'Failed to update user');
      setLoading(false);
      throw err;
    }
  };

  // Google Sign-In function
  const googleSignIn = async (googleToken) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the Google sign-in service
      const userData = await googleSignInService(googleToken);
      
      // Save user data to localStorage
      localStorage.setItem('userData', JSON.stringify(userData));
      
      // Update state
      setCurrentUser(userData);
      setLoading(false);
      return userData;
    } catch (err) {
      setError(err.message || 'Google authentication failed');
      setLoading(false);
      throw err;
    }
  };

  // Forgot password function
  const forgotPassword = async (email) => {
    setLoading(true);
    setError(null);
    
    try {
      // Call the forgot password service
      const result = await forgotPasswordService(email);
      setLoading(false);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to send reset email');
      setLoading(false);
      throw err;
    }
  };

  const value = {
    currentUser,
    loading,
    error,
    signup,
    login,
    logout,
    getUserData,
    updateUser,
    googleSignIn,
    forgotPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;