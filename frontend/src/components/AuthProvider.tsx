import React, { useState, useEffect } from 'react';
import { apiService } from '../services/api';
import { UserProfile } from '../types';
import { AuthContext } from '../hooks/useAuth';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('agriscan_token'));
  const [user, setUser] = useState<UserProfile | null>(null);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    apiService
      .getMe()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile);
        }
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem('agriscan_token');
          setToken(null);
          setUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem('agriscan_token', newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem('agriscan_token');
    setToken(null);
    setUser(null);
  };

  const activeUser = token ? user : null;

  return (
    <AuthContext.Provider value={{ token, user: activeUser, isAuthenticated: !!token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

