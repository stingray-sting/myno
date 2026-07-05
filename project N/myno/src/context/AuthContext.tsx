import { createContext, useContext, useState, type ReactNode } from 'react';
import type { UserProfile } from '../types';
import { hashPassword, hasSession, loadUser, saveUser, setSession } from '../services/storage';

interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  /** Creates an account the first time the app is used (no user exists yet). */
  register: (username: string, password: string, displayName: string) => Promise<void>;
  /** Returns true if the credentials matched. */
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  changePassword: (newPassword: string) => Promise<void>;
  updateProfile: (partial: Partial<Pick<UserProfile, 'username' | 'displayName'>>) => void;
  hasAccount: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => loadUser());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => hasSession());

  const register = async (username: string, password: string, displayName: string) => {
    const passwordHash = await hashPassword(password);
    const profile: UserProfile = {
      username,
      passwordHash,
      displayName: displayName || username,
      createdAt: new Date().toISOString(),
    };
    saveUser(profile);
    setUser(profile);
  };

  const login = async (username: string, password: string) => {
    const existing = user ?? loadUser();
    if (!existing) return false;
    const hash = await hashPassword(password);
    const ok = existing.username.toLowerCase() === username.toLowerCase() && hash === existing.passwordHash;
    if (ok) {
      setSession(true);
      setIsAuthenticated(true);
    }
    return ok;
  };

  const logout = () => {
    setSession(false);
    setIsAuthenticated(false);
  };

  const changePassword = async (newPassword: string) => {
    if (!user) return;
    const passwordHash = await hashPassword(newPassword);
    const updated = { ...user, passwordHash };
    saveUser(updated);
    setUser(updated);
  };

  const updateProfile = (partial: Partial<Pick<UserProfile, 'username' | 'displayName'>>) => {
    if (!user) return;
    const updated = { ...user, ...partial };
    saveUser(updated);
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, register, login, logout, changePassword, updateProfile, hasAccount: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
