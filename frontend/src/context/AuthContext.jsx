import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem('jsn_cms_admin');
    if (!saved) return null;
    try {
      return JSON.parse(saved);
    } catch (_error) {
      localStorage.removeItem('jsn_cms_admin');
      localStorage.removeItem('jsn_cms_token');
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('jsn_cms_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authApi.me();
        setAdmin(res.data.data);
        localStorage.setItem('jsn_cms_admin', JSON.stringify(res.data.data));
      } catch (_err) {
        localStorage.removeItem('jsn_cms_token');
        localStorage.removeItem('jsn_cms_admin');
        setToken(null);
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    };
    verifySession();
  }, [token]);

  const login = async (email, password) => {
    const res = await authApi.login({ email, password });
    const { token: jwtToken, admin: adminData } = res.data.data;
    localStorage.setItem('jsn_cms_token', jwtToken);
    localStorage.setItem('jsn_cms_admin', JSON.stringify(adminData));
    setToken(jwtToken);
    setAdmin(adminData);
    return adminData;
  };

  const logout = () => {
    localStorage.removeItem('jsn_cms_token');
    localStorage.removeItem('jsn_cms_admin');
    setToken(null);
    setAdmin(null);
  };

  return (
    <AuthContext.Provider value={{ admin, token, loading, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
