import { useEffect } from 'react';
import api from '../services/api';

const ProtectedRoute = ({ children, redirectTo = '#login' }) => {
  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    
    if (!isAuthenticated) {
      alert('Anda harus login terlebih dahulu untuk mengakses halaman ini!');
      window.location.hash = redirectTo;
    }
  }, [redirectTo]);

  const isAuthenticated = api.auth.isAuthenticated();
  
  if (!isAuthenticated) {
    return null;
  }

  return children;
};

export default ProtectedRoute;
