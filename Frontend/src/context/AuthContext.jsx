import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('voyara_user');
    const token = localStorage.getItem('voyara_token');
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('voyara_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const u = data.user || data;
    localStorage.setItem('voyara_token', data.token);
    localStorage.setItem('voyara_user', JSON.stringify(u));
    setUser(u);
    return data;
  };

  const register = async (name, email, password, preferredUnit = 'C') => {
    const { data } = await api.post('/auth/register', { name, email, password, preferredUnit });
    const u = data.user || data;
    localStorage.setItem('voyara_token', data.token);
    localStorage.setItem('voyara_user', JSON.stringify(u));
    setUser(u);
    return data;
  };

  const demoLogin = async () => {
    const { data } = await api.post('/auth/demo-login');
    const u = data.user || data;
    localStorage.setItem('voyara_token', data.token);
    localStorage.setItem('voyara_user', JSON.stringify(u));
    setUser(u);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('voyara_token');
    localStorage.removeItem('voyara_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, demoLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
