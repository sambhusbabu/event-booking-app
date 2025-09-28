import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';

type AuthContextType = {
  token: string | null;
  login: (email: string, password: string) => Promise<string>;
  register: (email: string, password: string, name: string) => Promise<string>;
  logout: () => Promise<string>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setTokenState] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const t = await getToken();
      setTokenState(t);
    })();
  }, []);

  const login = async (email: string, password: string): Promise<string> => {
    try {
      const res = await api.login(email, password);
      await setToken(res.token);
      setTokenState(res.token);
      return Promise.resolve('Login successful');
    } catch (error) {
      console.log('Login error:', error);
      setTokenState(null);
      return Promise.reject(error);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const res = await api.register(email, password, name);
      await setToken(res.token);
      setTokenState(res.token);
      return Promise.resolve('Registration successful');
    } catch (error) {
      console.log('Register error:', error);
      setTokenState(null);
      return Promise.reject(error);
    }
  };

  const logout = async () => {
    try {
      await setToken(null);
      setTokenState(null);
      return Promise.resolve('Logout successful');
    } catch (error) {
      console.log('Logout error:', error);
      return Promise.reject(error);
    }

  };

  return (
    <AuthContext.Provider value={{ token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
