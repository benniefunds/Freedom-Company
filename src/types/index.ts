// User Types
export interface User {
  id: string;
  username: string;
  password: string;
  email: string;
  fullName: string;
  phone: string;
  balance: number;
  referralCode: string;
  referredBy: string | null;
  referralCount: number;
  referralEarnings: number;
  createdAt: string;
  isActive: boolean;
  // User-specific settings (for user-admin panel)
  userSettings?: UserSettings;
}

// User-specific settings for user-admin panel
export interface UserSettings {
  withdrawalFee: number;
  minWithdrawal: number;
  maxWithdrawal: number;
  gcashName: string;
  gcashNumber: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  whatsappNumber: string;
  whatsappGroupLink: string;
}

// Investment Plan Types
export interface InvestmentPlan {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  profitPercent: number;
  durationHours: number;
  description: string;
}

export interface UserInvestment {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  amount: number;
  profitPercent: number;
  durationHours: number;
  expectedReturn: number;
  startTime: string;
  endTime: string;
  status: 'active' | 'completed' | 'cancelled';
  isPaid: boolean;
}

// Transaction Types
export interface Transaction {
  id: string;
  userId: string;
  type: 'deposit' | 'withdrawal' | 'investment' | 'profit' | 'referral' | 'admin_add' | 'admin_deduct';
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
  description: string;
  createdAt: string;
  processedAt?: string;
  proofImage?: string;
  paymentMethod?: string;
  accountDetails?: string;
}

// Deposit Types
export interface Deposit {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  method: 'gcash' | 'bank';
  proofImage: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  processedAt?: string;
  adminNote?: string;
}

// Withdrawal Types
export interface Withdrawal {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: 'gcash' | 'bank';
  accountDetails: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  processedAt?: string;
  adminNote?: string;
}

// Chat Types
export interface ChatMessage {
  id: string;
  userId: string;
  sender: 'user' | 'admin';
  message: string;
  timestamp: string;
  isRead: boolean;
}

// Referral Types
export interface Referral {
  id: string;
  referrerId: string;
  referredId: string;
  referredUsername: string;
  amount: number;
  createdAt: string;
}

// System Settings Types
export interface SystemSettings {
  withdrawalFee: number;
  minWithdrawal: number;
  maxWithdrawal: number;
  minDeposit: number;
  maxDeposit: number;
  gcashName: string;
  gcashNumber: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  whatsappNumber: string;
  whatsappGroupLink: string;
  referralBonus: number;
}

// Admin Types
export interface AdminSession {
  userId: string;
  username: string;
  isSuperAdmin: boolean;
  loginTime: string;
}

// Notification Types
export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  isRead: boolean;
  createdAt: string;
}

// Testimonial Types
export interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  content: string;
  rating: number;
  date: string;
}
