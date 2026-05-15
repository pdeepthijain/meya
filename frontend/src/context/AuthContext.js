'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [chef, setChef] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('meya_token');
    if (token) {
      authAPI.getMe()
        .then(res => {
          setUser(res.data.user);
          setChef(res.data.chef || null);
        })
        .catch(() => {
          localStorage.removeItem('meya_token');
          localStorage.removeItem('meya_user');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = (userData, chefData, token) => {
    localStorage.setItem('meya_token', token);
    localStorage.setItem('meya_user', JSON.stringify(userData));
    setUser(userData);
    setChef(chefData || null);
  };

  const logout = () => {
    localStorage.removeItem('meya_token');
    localStorage.removeItem('meya_user');
    setUser(null);
    setChef(null);
  };

  const updateChef = (chefData) => setChef(chefData);

  return (
    <AuthContext.Provider value={{ user, chef, loading, login, logout, updateChef }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
