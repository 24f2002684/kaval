import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { Household, User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  household: Household | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<User>;
  demoLogin: (role: UserRole) => Promise<User>;
  setSession: (token: string, user: User, household?: Household | null) => void;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [household, setHousehold] = useState<Household | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('octus_token') || localStorage.getItem('kaval_token'));
  const [loading, setLoading] = useState<boolean>(true);

  const refreshProfile = async () => {
    const t = localStorage.getItem('octus_token') || localStorage.getItem('kaval_token');
    if (!t) {
      setLoading(false);
      return;
    }
    try {
      const data = await api.get<{ user: User & { _id?: string }; household: Household | null }>('/auth/me');
      setUser({
        id: data.user.id || data.user._id || '',
        name: data.user.name,
        email: data.user.email,
        mobile: data.user.mobile,
        role: data.user.role,
        householdId: data.user.householdId,
      });
      setHousehold(data.household || null);
    } catch {
      localStorage.removeItem('octus_token');
      localStorage.removeItem('kaval_token');
      setToken(null);
      setUser(null);
      setHousehold(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshProfile();
  }, []);

  const setSession = (newToken: string, newUser: User, newHousehold: Household | null = null) => {
    localStorage.setItem('octus_token', newToken);
    setToken(newToken);
    setUser(newUser);
    if (newHousehold !== undefined) {
      setHousehold(newHousehold);
    }
  };

  const login = async (identifier: string, password: string) => {
    const data = await api.post<{ token: string; user: User }>('/auth/login', { identifier, password });
    setSession(data.token, data.user);
    await refreshProfile();
    return data.user;
  };

  const demoLogin = async (role: UserRole) => {
    const data = await api.post<{ token: string; user: User; household: Household | null }>('/auth/demo', { role });
    setSession(data.token, data.user, data.household);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem('octus_token');
    localStorage.removeItem('kaval_token');
    setToken(null);
    setUser(null);
    setHousehold(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, household, token, loading, login, demoLogin, setSession, refreshProfile, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
