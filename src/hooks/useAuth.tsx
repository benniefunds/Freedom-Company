import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { User } from '@/types';
import * as db from '@/services/database';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  refreshUser: () => void;
}

interface RegisterData {
  username: string;
  password: string;
  email: string;
  fullName: string;
  phone: string;
  referralCode?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    db.initializeDatabase();
    const currentUser = db.getCurrentUser();
    if (currentUser) {
      const freshUser = db.getUserById(currentUser.id);
      if (freshUser) {
        setUser(freshUser);
        db.setCurrentUser(freshUser);
      } else {
        db.setCurrentUser(null);
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string): Promise<{ success: boolean; message: string }> => {
    const foundUser = db.getUserByUsername(username);
    if (!foundUser) {
      return { success: false, message: 'User not found' };
    }
    if (foundUser.password !== password) {
      return { success: false, message: 'Invalid password' };
    }
    if (!foundUser.isActive) {
      return { success: false, message: 'Account is disabled' };
    }
    
    setUser(foundUser);
    db.setCurrentUser(foundUser);
    return { success: true, message: 'Login successful' };
  };

  const register = async (data: RegisterData): Promise<{ success: boolean; message: string }> => {
    // Check if username exists
    const existingUser = db.getUserByUsername(data.username);
    if (existingUser) {
      return { success: false, message: 'Username already taken' };
    }

    // Validate referral code if provided
    if (data.referralCode) {
      const referrer = db.getUserByReferralCode(data.referralCode);
      if (!referrer) {
        return { success: false, message: 'Invalid referral code' };
      }
    }

    try {
      const newUser = db.createUser({
        username: data.username,
        password: data.password,
        email: data.email,
        fullName: data.fullName,
        phone: data.phone,
        referralCode: data.referralCode
      });
      setUser(newUser);
      db.setCurrentUser(newUser);
      return { success: true, message: 'Registration successful' };
    } catch (error) {
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  };

  const logout = () => {
    setUser(null);
    db.setCurrentUser(null);
    db.setAdminSession(null);
  };

  const refreshUser = () => {
    if (user) {
      const freshUser = db.getUserById(user.id);
      if (freshUser) {
        setUser(freshUser);
        db.setCurrentUser(freshUser);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
