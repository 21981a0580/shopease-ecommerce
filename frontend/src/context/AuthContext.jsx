import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axiosClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('shopease_user');
    return s ? JSON.parse(s) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('shopease_token'));
  const [cartCount, setCartCount] = useState(0);

  const refreshCartCount = async () => {
    if (!localStorage.getItem('shopease_token')) {
      setCartCount(0);
      return;
    }
    try {
      const { data } = await api.get('/cart');
      setCartCount(data.totalItems || 0);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCartCount();
    const onUnauthorized = () => {
      setToken(null);
      setUser(null);
      setCartCount(0);
    };
    window.addEventListener('shopease:unauthorized', onUnauthorized);
    return () => window.removeEventListener('shopease:unauthorized', onUnauthorized);
  }, [token]);

  const persist = (data) => {
    const u = { userId: data.userId, fullName: data.fullName, email: data.email, role: data.role };
    localStorage.setItem('shopease_token', data.token);
    localStorage.setItem('shopease_user', JSON.stringify(u));
    setToken(data.token);
    setUser(u);
  };

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    persist(data);
    return data;
  };

  const register = async (fullName, email, password) => {
    const { data } = await api.post('/auth/register', { fullName, email, password });
    persist(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('shopease_token');
    localStorage.removeItem('shopease_user');
    setToken(null);
    setUser(null);
    setCartCount(0);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        isAdmin: user?.role === 'ADMIN',
        cartCount,
        setCartCount,
        refreshCartCount,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
