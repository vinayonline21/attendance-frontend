import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('jwt');
    const role = localStorage.getItem('role');
    if (token && role) {
      setUser({ role });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const resp = await api.post('/login', { email, password });
      const { jwt, role } = resp.data;
      localStorage.setItem('jwt', jwt);
      localStorage.setItem('role', role);
      setUser({ role });
      return role;
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('jwt');
    localStorage.removeItem('role');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
