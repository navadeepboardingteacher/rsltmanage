import React, { createContext, useContext, useState, useEffect } from 'react';
import { db } from '../lib/db';
import type { PublicConfig } from '../lib/db';

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  username: string;
  password?: string; // Only used for login comparisons
  role: UserRole;
  expiresAt: string | 'never';
  createdAt: string;
}

interface AuthContextType {
  currentUser: User | null;
  users: User[];
  login: (username: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  deleteUser: (id: string) => void;
  publicConfig: PublicConfig | null;
  updatePublicConfig: (config: PublicConfig) => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY_USERS = 'schl_result_users';
const STORAGE_KEY_SESSION = 'schl_result_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [publicConfig, setPublicConfig] = useState<PublicConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize users, session, and config
  useEffect(() => {
    const init = async () => {
      const savedUsers = localStorage.getItem(STORAGE_KEY_USERS);
      if (savedUsers) {
        setUsers(JSON.parse(savedUsers));
      } else {
        // Default Admin
        const defaultAdmin: User = {
          id: '1',
          username: 'admin',
          password: 'admin', // In a real app, this would be hashed
          role: 'admin',
          expiresAt: 'never',
          createdAt: new Date().toISOString(),
        };
        setUsers([defaultAdmin]);
        localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify([defaultAdmin]));
      }

      const savedSession = localStorage.getItem(STORAGE_KEY_SESSION);
      if (savedSession) {
        setCurrentUser(JSON.parse(savedSession));
      }

      const pConfig = await db.getPublicConfig();
      setPublicConfig(pConfig);
      
      setIsLoading(false);
    };
    init();
  }, []);

  // Save users whenever they change
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
    }
  }, [users, isLoading]);

  const login = (username: string, password: string) => {
    const user = users.find(u => u.username === username);
    
    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid username or password' };
    }

    // Check expiration
    if (user.expiresAt !== 'never') {
      const expiryDate = new Date(user.expiresAt);
      if (expiryDate < new Date()) {
        return { success: false, message: 'Your account has expired. Please contact the administrator.' };
      }
    }

    const sessionUser = { ...user };
    delete sessionUser.password; // Don't store password in session
    
    setCurrentUser(sessionUser);
    localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(sessionUser));
    return { success: true };
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_KEY_SESSION);
  };

  const addUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    const newUser: User = {
      ...userData,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const deleteUser = (id: string) => {
    setUsers(prev => prev.filter(u => u.id !== id));
  };

  const updatePublicConfig = async (config: PublicConfig) => {
    await db.savePublicConfig(config);
    setPublicConfig(config);
  };

  return (
    <AuthContext.Provider value={{ currentUser, users, login, logout, addUser, updateUser, deleteUser, publicConfig, updatePublicConfig, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
