import type { 
  User, 
  UserSettings,
  InvestmentPlan, 
  UserInvestment, 
  Transaction, 
  Deposit, 
  Withdrawal, 
  ChatMessage, 
  Referral, 
  SystemSettings,
  Testimonial,
  Notification
} from '@/types';

// Database Keys
const DB_KEYS = {
  USERS: 'fc_users',
  PLANS: 'fc_plans',
  INVESTMENTS: 'fc_investments',
  TRANSACTIONS: 'fc_transactions',
  DEPOSITS: 'fc_deposits',
  WITHDRAWALS: 'fc_withdrawals',
  CHATS: 'fc_chats',
  REFERRALS: 'fc_referrals',
  SETTINGS: 'fc_settings',
  TESTIMONIALS: 'fc_testimonials',
  NOTIFICATIONS: 'fc_notifications',
  CURRENT_USER: 'fc_current_user',
  ADMIN_SESSION: 'fc_admin_session',
  SUPER_ADMIN_SESSION: 'fc_super_admin_session'
};

// Default System Settings
const defaultSettings: SystemSettings = {
  withdrawalFee: 50,
  minWithdrawal: 500,
  maxWithdrawal: 50000,
  minDeposit: 500,
  maxDeposit: 100000,
  gcashName: 'Freedom Company',
  gcashNumber: '0917-123-4567',
  bankName: 'BDO',
  bankAccountName: 'Freedom Company Inc.',
  bankAccountNumber: '1234-5678-9012',
  whatsappNumber: '+19566472913',
  whatsappGroupLink: 'https://chat.whatsapp.com/JIrapWAecPiGNhTywOl37w?mode=gi_t',
  referralBonus: 2000
};

// Default User Settings
const defaultUserSettings = (globalSettings: SystemSettings): UserSettings => ({
  withdrawalFee: globalSettings.withdrawalFee,
  minWithdrawal: globalSettings.minWithdrawal,
  maxWithdrawal: globalSettings.maxWithdrawal,
  gcashName: globalSettings.gcashName,
  gcashNumber: globalSettings.gcashNumber,
  bankName: globalSettings.bankName,
  bankAccountName: globalSettings.bankAccountName,
  bankAccountNumber: globalSettings.bankAccountNumber,
  whatsappNumber: globalSettings.whatsappNumber,
  whatsappGroupLink: globalSettings.whatsappGroupLink
});

// Default Investment Plans
const defaultPlans: InvestmentPlan[] = [
  {
    id: 'plan-1',
    name: 'Starter Plan',
    minAmount: 5000,
    maxAmount: 10000,
    profitPercent: 15,
    durationHours: 8,
    description: 'Perfect for beginners. Earn 15% profit in just 8 hours!'
  },
  {
    id: 'plan-2',
    name: 'Growth Plan',
    minAmount: 11000,
    maxAmount: 25000,
    profitPercent: 20,
    durationHours: 8,
    description: 'Accelerate your wealth. Earn 20% profit in 8 hours!'
  },
  {
    id: 'plan-3',
    name: 'Premium Plan',
    minAmount: 26000,
    maxAmount: 50000,
    profitPercent: 25,
    durationHours: 8,
    description: 'Maximum returns for serious investors. 25% profit in 8 hours!'
  }
];

// Default Testimonials
const defaultTestimonials: Testimonial[] = [
  {
    id: 'test-1',
    name: 'Maria Santos',
    location: 'Manila, Philippines',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Maria',
    content: 'Freedom Company changed my life! I invested ₱10,000 and got ₱12,000 back in just 8 hours. 100% legit and paying!',
    rating: 5,
    date: '2024-03-20'
  },
  {
    id: 'test-2',
    name: 'Juan Dela Cruz',
    location: 'Cebu, Philippines',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Juan',
    content: 'Sobrang galing! I was skeptical at first but they really pay. I\'ve earned ₱50,000 in referral bonuses alone!',
    rating: 5,
    date: '2024-03-18'
  },
  {
    id: 'test-3',
    name: 'Ana Reyes',
    location: 'Davao, Philippines',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ana',
    content: 'The best investment platform in the Philippines. Fast withdrawals, excellent support. Highly recommended!',
    rating: 5,
    date: '2024-03-15'
  },
  {
    id: 'test-4',
    name: 'Pedro Garcia',
    location: 'Quezon City, Philippines',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Pedro',
    content: 'I\'ve tried many platforms but Freedom Company is the only one that delivers what they promise. 100% paying!',
    rating: 5,
    date: '2024-03-12'
  }
];

// Initialize Database
export const initializeDatabase = () => {
  if (!localStorage.getItem(DB_KEYS.PLANS)) {
    localStorage.setItem(DB_KEYS.PLANS, JSON.stringify(defaultPlans));
  }
  if (!localStorage.getItem(DB_KEYS.SETTINGS)) {
    localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(defaultSettings));
  }
  if (!localStorage.getItem(DB_KEYS.TESTIMONIALS)) {
    localStorage.setItem(DB_KEYS.TESTIMONIALS, JSON.stringify(defaultTestimonials));
  }
  if (!localStorage.getItem(DB_KEYS.USERS)) {
    localStorage.setItem(DB_KEYS.USERS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.INVESTMENTS)) {
    localStorage.setItem(DB_KEYS.INVESTMENTS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.TRANSACTIONS)) {
    localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.DEPOSITS)) {
    localStorage.setItem(DB_KEYS.DEPOSITS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.WITHDRAWALS)) {
    localStorage.setItem(DB_KEYS.WITHDRAWALS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.CHATS)) {
    localStorage.setItem(DB_KEYS.CHATS, JSON.stringify({}));
  }
  if (!localStorage.getItem(DB_KEYS.REFERRALS)) {
    localStorage.setItem(DB_KEYS.REFERRALS, JSON.stringify([]));
  }
  if (!localStorage.getItem(DB_KEYS.NOTIFICATIONS)) {
    localStorage.setItem(DB_KEYS.NOTIFICATIONS, JSON.stringify([]));
  }
};

// Generic CRUD Operations
const getItems = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setItems = <T>(key: string, items: T[]) => {
  localStorage.setItem(key, JSON.stringify(items));
};

// User Operations
export const getUsers = (): User[] => getItems<User>(DB_KEYS.USERS);

export const getUserById = (id: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.id === id);
};

export const getUserByUsername = (username: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.username.toLowerCase() === username.toLowerCase());
};

export const getUserByReferralCode = (code: string): User | undefined => {
  const users = getUsers();
  return users.find(u => u.referralCode === code);
};

export const createUser = (userData: { username: string; password: string; email: string; fullName: string; phone: string; referralCode?: string }): User => {
  const users = getUsers();
  const globalSettings = getSettings();
  
  const newUser: User = {
    id: `user-${Date.now()}`,
    username: userData.username,
    password: userData.password,
    email: userData.email,
    fullName: userData.fullName,
    phone: userData.phone,
    referralCode: `FC${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
    referredBy: userData.referralCode || null,
    referralCount: 0,
    referralEarnings: 0,
    balance: 0,
    createdAt: new Date().toISOString(),
    isActive: true,
    userSettings: defaultUserSettings(globalSettings)
  };
  
  users.push(newUser);
  setItems(DB_KEYS.USERS, users);
  
  // Process referral if exists
  if (newUser.referredBy) {
    const referrer = getUserByReferralCode(newUser.referredBy);
    if (referrer) {
      updateUser(referrer.id, { 
        referralCount: referrer.referralCount + 1,
        referralEarnings: referrer.referralEarnings + globalSettings.referralBonus
      });
      createReferral({
        referrerId: referrer.id,
        referredId: newUser.id,
        referredUsername: newUser.username,
        amount: globalSettings.referralBonus
      });
    }
  }
  
  return newUser;
};

export const updateUser = (id: string, updates: Partial<User>): User | null => {
  const users = getUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  setItems(DB_KEYS.USERS, users);
  return users[index];
};

// Balance Operations
export const addToBalance = (userId: string, amount: number, reason: string = 'Admin addition'): User | null => {
  const user = getUserById(userId);
  if (!user) return null;
  
  const updatedUser = updateUser(userId, { balance: user.balance + amount });
  if (updatedUser) {
    createTransaction({
      userId,
      type: 'admin_add',
      amount,
      status: 'approved',
      description: reason
    });
  }
  return updatedUser;
};

export const subtractFromBalance = (userId: string, amount: number, reason: string = 'Admin deduction'): User | null => {
  const user = getUserById(userId);
  if (!user || user.balance < amount) return null;
  
  const updatedUser = updateUser(userId, { balance: user.balance - amount });
  if (updatedUser) {
    createTransaction({
      userId,
      type: 'admin_deduct',
      amount,
      status: 'approved',
      description: reason
    });
  }
  return updatedUser;
};

// User Settings Operations
export const getUserSettings = (userId: string): UserSettings => {
  const user = getUserById(userId);
  const globalSettings = getSettings();
  return user?.userSettings || defaultUserSettings(globalSettings);
};

export const updateUserSettings = (userId: string, updates: Partial<UserSettings>): UserSettings | null => {
  const user = getUserById(userId);
  if (!user) return null;
  
  const currentSettings = user.userSettings || defaultUserSettings(getSettings());
  const updatedSettings = { ...currentSettings, ...updates };
  
  updateUser(userId, { userSettings: updatedSettings });
  return updatedSettings;
};

// Investment Plan Operations
export const getPlans = (): InvestmentPlan[] => getItems<InvestmentPlan>(DB_KEYS.PLANS);

export const getPlanById = (id: string): InvestmentPlan | undefined => {
  const plans = getPlans();
  return plans.find(p => p.id === id);
};

export const createPlan = (plan: Omit<InvestmentPlan, 'id'>): InvestmentPlan => {
  const plans = getPlans();
  const newPlan: InvestmentPlan = { ...plan, id: `plan-${Date.now()}` };
  plans.push(newPlan);
  setItems(DB_KEYS.PLANS, plans);
  return newPlan;
};

export const updatePlan = (id: string, updates: Partial<InvestmentPlan>): InvestmentPlan | null => {
  const plans = getPlans();
  const index = plans.findIndex(p => p.id === id);
  if (index === -1) return null;
  plans[index] = { ...plans[index], ...updates };
  setItems(DB_KEYS.PLANS, plans);
  return plans[index];
};

export const deletePlan = (id: string): boolean => {
  const plans = getPlans();
  const filtered = plans.filter(p => p.id !== id);
  if (filtered.length === plans.length) return false;
  setItems(DB_KEYS.PLANS, filtered);
  return true;
};

// User Investment Operations
export const getInvestments = (): UserInvestment[] => getItems<UserInvestment>(DB_KEYS.INVESTMENTS);

export const getUserInvestments = (userId: string): UserInvestment[] => {
  const investments = getInvestments();
  return investments.filter(i => i.userId === userId).sort((a, b) => 
    new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );
};

export const getActiveInvestments = (userId: string): UserInvestment[] => {
  return getUserInvestments(userId).filter(i => i.status === 'active');
};

export const createInvestment = (investment: Omit<UserInvestment, 'id' | 'startTime' | 'endTime' | 'status' | 'isPaid'>): UserInvestment => {
  const investments = getInvestments();
  const now = new Date();
  const endTime = new Date(now.getTime() + investment.durationHours * 60 * 60 * 1000);
  
  const newInvestment: UserInvestment = {
    ...investment,
    id: `inv-${Date.now()}`,
    startTime: now.toISOString(),
    endTime: endTime.toISOString(),
    status: 'active',
    isPaid: false
  };
  investments.push(newInvestment);
  setItems(DB_KEYS.INVESTMENTS, investments);
  return newInvestment;
};

export const updateInvestment = (id: string, updates: Partial<UserInvestment>): UserInvestment | null => {
  const investments = getInvestments();
  const index = investments.findIndex(i => i.id === id);
  if (index === -1) return null;
  investments[index] = { ...investments[index], ...updates };
  setItems(DB_KEYS.INVESTMENTS, investments);
  return investments[index];
};

// Check and process completed investments
export const processCompletedInvestments = (userId: string): UserInvestment[] => {
  const investments = getUserInvestments(userId);
  const now = new Date();
  const completed: UserInvestment[] = [];
  
  investments.forEach(inv => {
    if (inv.status === 'active' && new Date(inv.endTime) <= now) {
      updateInvestment(inv.id, { status: 'completed' });
      if (!inv.isPaid) {
        const user = getUserById(inv.userId);
        if (user) {
          updateUser(user.id, { balance: user.balance + inv.expectedReturn });
          createTransaction({
            userId: user.id,
            type: 'profit',
            amount: inv.expectedReturn,
            status: 'approved',
            description: `Profit from ${inv.planName} investment`
          });
          updateInvestment(inv.id, { isPaid: true });
        }
      }
      completed.push(inv);
    }
  });
  
  return completed;
};

// Transaction Operations
export const getTransactions = (): Transaction[] => getItems<Transaction>(DB_KEYS.TRANSACTIONS);

export const getUserTransactions = (userId: string): Transaction[] => {
  const transactions = getTransactions();
  return transactions.filter(t => t.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const createTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt'>): Transaction => {
  const transactions = getTransactions();
  const newTransaction: Transaction = {
    ...transaction,
    id: `trx-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  transactions.push(newTransaction);
  setItems(DB_KEYS.TRANSACTIONS, transactions);
  return newTransaction;
};

// Deposit Operations
export const getDeposits = (): Deposit[] => getItems<Deposit>(DB_KEYS.DEPOSITS);

export const getUserDeposits = (userId: string): Deposit[] => {
  const deposits = getDeposits();
  return deposits.filter(d => d.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getPendingDeposits = (): Deposit[] => {
  const deposits = getDeposits();
  return deposits.filter(d => d.status === 'pending').sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const createDeposit = (deposit: Omit<Deposit, 'id' | 'createdAt' | 'status'>): Deposit => {
  const deposits = getDeposits();
  const newDeposit: Deposit = {
    ...deposit,
    id: `dep-${Date.now()}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  deposits.push(newDeposit);
  setItems(DB_KEYS.DEPOSITS, deposits);
  createTransaction({
    userId: deposit.userId,
    type: 'deposit',
    amount: deposit.amount,
    status: 'pending',
    description: `Deposit via ${deposit.method.toUpperCase()}`,
    proofImage: deposit.proofImage,
    paymentMethod: deposit.method
  });
  return newDeposit;
};

export const approveDeposit = (id: string, adminNote?: string): Deposit | null => {
  const deposits = getDeposits();
  const index = deposits.findIndex(d => d.id === id);
  if (index === -1) return null;
  
  deposits[index] = { 
    ...deposits[index], 
    status: 'approved', 
    processedAt: new Date().toISOString(),
    adminNote 
  };
  setItems(DB_KEYS.DEPOSITS, deposits);
  
  // Update user balance
  const user = getUserById(deposits[index].userId);
  if (user) {
    updateUser(user.id, { balance: user.balance + deposits[index].amount });
    
    // Update transaction
    const transactions = getTransactions();
    const trxIndex = transactions.findIndex(t => 
      t.type === 'deposit' && t.userId === deposits[index].userId && 
      t.amount === deposits[index].amount && t.status === 'pending'
    );
    if (trxIndex !== -1) {
      transactions[trxIndex] = { 
        ...transactions[trxIndex], 
        status: 'approved',
        processedAt: new Date().toISOString()
      };
      setItems(DB_KEYS.TRANSACTIONS, transactions);
    }
  }
  
  return deposits[index];
};

export const rejectDeposit = (id: string, adminNote?: string): Deposit | null => {
  const deposits = getDeposits();
  const index = deposits.findIndex(d => d.id === id);
  if (index === -1) return null;
  
  deposits[index] = { 
    ...deposits[index], 
    status: 'rejected', 
    processedAt: new Date().toISOString(),
    adminNote 
  };
  setItems(DB_KEYS.DEPOSITS, deposits);
  
  // Update transaction
  const transactions = getTransactions();
  const trxIndex = transactions.findIndex(t => 
    t.type === 'deposit' && t.userId === deposits[index].userId && 
    t.amount === deposits[index].amount && t.status === 'pending'
  );
  if (trxIndex !== -1) {
    transactions[trxIndex] = { 
      ...transactions[trxIndex], 
      status: 'rejected',
      processedAt: new Date().toISOString()
    };
    setItems(DB_KEYS.TRANSACTIONS, transactions);
  }
  
  return deposits[index];
};

// Withdrawal Operations
export const getWithdrawals = (): Withdrawal[] => getItems<Withdrawal>(DB_KEYS.WITHDRAWALS);

export const getUserWithdrawals = (userId: string): Withdrawal[] => {
  const withdrawals = getWithdrawals();
  return withdrawals.filter(w => w.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const getPendingWithdrawals = (): Withdrawal[] => {
  const withdrawals = getWithdrawals();
  return withdrawals.filter(w => w.status === 'pending').sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const createWithdrawal = (withdrawal: Omit<Withdrawal, 'id' | 'createdAt' | 'status' | 'processedAt'>): Withdrawal | null => {
  const user = getUserById(withdrawal.userId);
  if (!user || user.balance < withdrawal.amount + withdrawal.fee) return null;
  
  // Deduct from balance immediately
  updateUser(user.id, { balance: user.balance - withdrawal.amount - withdrawal.fee });
  
  const withdrawals = getWithdrawals();
  const newWithdrawal: Withdrawal = {
    ...withdrawal,
    id: `wdr-${Date.now()}`,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  withdrawals.push(newWithdrawal);
  setItems(DB_KEYS.WITHDRAWALS, withdrawals);
  
  createTransaction({
    userId: withdrawal.userId,
    type: 'withdrawal',
    amount: withdrawal.amount,
    status: 'pending',
    description: `Withdrawal via ${withdrawal.method.toUpperCase()}`,
    paymentMethod: withdrawal.method,
    accountDetails: withdrawal.accountDetails
  });
  
  return newWithdrawal;
};

export const approveWithdrawal = (id: string, adminNote?: string): Withdrawal | null => {
  const withdrawals = getWithdrawals();
  const index = withdrawals.findIndex(w => w.id === id);
  if (index === -1) return null;
  
  withdrawals[index] = { 
    ...withdrawals[index], 
    status: 'approved', 
    processedAt: new Date().toISOString(),
    adminNote 
  };
  setItems(DB_KEYS.WITHDRAWALS, withdrawals);
  
  // Update transaction
  const transactions = getTransactions();
  const trxIndex = transactions.findIndex(t => 
    t.type === 'withdrawal' && t.userId === withdrawals[index].userId && 
    t.amount === withdrawals[index].amount && t.status === 'pending'
  );
  if (trxIndex !== -1) {
    transactions[trxIndex] = { 
      ...transactions[trxIndex], 
      status: 'approved',
      processedAt: new Date().toISOString()
    };
    setItems(DB_KEYS.TRANSACTIONS, transactions);
  }
  
  return withdrawals[index];
};

export const rejectWithdrawal = (id: string, adminNote?: string): Withdrawal | null => {
  const withdrawals = getWithdrawals();
  const index = withdrawals.findIndex(w => w.id === id);
  if (index === -1) return null;
  
  const withdrawal = withdrawals[index];
  
  // Refund user
  const user = getUserById(withdrawal.userId);
  if (user) {
    updateUser(user.id, { balance: user.balance + withdrawal.amount + withdrawal.fee });
  }
  
  withdrawals[index] = { 
    ...withdrawal, 
    status: 'rejected', 
    processedAt: new Date().toISOString(),
    adminNote 
  };
  setItems(DB_KEYS.WITHDRAWALS, withdrawals);
  
  // Update transaction
  const transactions = getTransactions();
  const trxIndex = transactions.findIndex(t => 
    t.type === 'withdrawal' && t.userId === withdrawal.userId && 
    t.amount === withdrawal.amount && t.status === 'pending'
  );
  if (trxIndex !== -1) {
    transactions[trxIndex] = { 
      ...transactions[trxIndex], 
      status: 'rejected',
      processedAt: new Date().toISOString()
    };
    setItems(DB_KEYS.TRANSACTIONS, transactions);
  }
  
  return withdrawals[index];
};

// Chat Operations
export const getChatMessages = (userId: string): ChatMessage[] => {
  const chats = JSON.parse(localStorage.getItem(DB_KEYS.CHATS) || '{}');
  return chats[userId] || [];
};

export const sendChatMessage = (userId: string, message: string, sender: 'user' | 'admin'): ChatMessage => {
  const chats = JSON.parse(localStorage.getItem(DB_KEYS.CHATS) || '{}');
  if (!chats[userId]) chats[userId] = [];
  
  const newMessage: ChatMessage = {
    id: `msg-${Date.now()}`,
    userId,
    sender,
    message,
    timestamp: new Date().toISOString(),
    isRead: false
  };
  
  chats[userId].push(newMessage);
  localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(chats));
  return newMessage;
};

export const markChatAsRead = (userId: string, isAdmin: boolean) => {
  const chats = JSON.parse(localStorage.getItem(DB_KEYS.CHATS) || '{}');
  if (!chats[userId]) return;
  
  chats[userId] = chats[userId].map((msg: ChatMessage) => {
    if (isAdmin && msg.sender === 'user') return { ...msg, isRead: true };
    if (!isAdmin && msg.sender === 'admin') return { ...msg, isRead: true };
    return msg;
  });
  
  localStorage.setItem(DB_KEYS.CHATS, JSON.stringify(chats));
};

export const getUnreadMessageCount = (userId: string, isAdmin: boolean): number => {
  const messages = getChatMessages(userId);
  return messages.filter(m => {
    if (isAdmin && m.sender === 'user' && !m.isRead) return true;
    if (!isAdmin && m.sender === 'admin' && !m.isRead) return true;
    return false;
  }).length;
};

// Referral Operations
export const getReferrals = (): Referral[] => getItems<Referral>(DB_KEYS.REFERRALS);

export const getUserReferrals = (userId: string): Referral[] => {
  const referrals = getReferrals();
  return referrals.filter(r => r.referrerId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const createReferral = (referral: Omit<Referral, 'id' | 'createdAt'>): Referral => {
  const referrals = getReferrals();
  const newReferral: Referral = {
    ...referral,
    id: `ref-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  referrals.push(newReferral);
  setItems(DB_KEYS.REFERRALS, referrals);
  
  // Create transaction for referral bonus
  createTransaction({
    userId: referral.referrerId,
    type: 'referral',
    amount: referral.amount,
    status: 'approved',
    description: `Referral bonus from @${referral.referredUsername}`
  });
  
  return newReferral;
};

// System Settings Operations
export const getSettings = (): SystemSettings => {
  const settings = localStorage.getItem(DB_KEYS.SETTINGS);
  return settings ? JSON.parse(settings) : defaultSettings;
};

export const updateSettings = (updates: Partial<SystemSettings>): SystemSettings => {
  const current = getSettings();
  const updated = { ...current, ...updates };
  localStorage.setItem(DB_KEYS.SETTINGS, JSON.stringify(updated));
  return updated;
};

// Testimonial Operations
export const getTestimonials = (): Testimonial[] => getItems<Testimonial>(DB_KEYS.TESTIMONIALS);

export const createTestimonial = (testimonial: Omit<Testimonial, 'id'>): Testimonial => {
  const testimonials = getTestimonials();
  const newTestimonial: Testimonial = {
    ...testimonial,
    id: `test-${Date.now()}`
  };
  testimonials.push(newTestimonial);
  setItems(DB_KEYS.TESTIMONIALS, testimonials);
  return newTestimonial;
};

// Notification Operations
export const getNotifications = (): Notification[] => getItems<Notification>(DB_KEYS.NOTIFICATIONS);

export const getUserNotifications = (userId: string): Notification[] => {
  const notifications = getNotifications();
  return notifications.filter(n => n.userId === userId).sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
};

export const createNotification = (notification: Omit<Notification, 'id' | 'createdAt'>): Notification => {
  const notifications = getNotifications();
  const newNotification: Notification = {
    ...notification,
    id: `notif-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  notifications.push(newNotification);
  setItems(DB_KEYS.NOTIFICATIONS, notifications);
  return newNotification;
};

export const markNotificationAsRead = (id: string): boolean => {
  const notifications = getNotifications();
  const index = notifications.findIndex(n => n.id === id);
  if (index === -1) return false;
  notifications[index] = { ...notifications[index], isRead: true };
  setItems(DB_KEYS.NOTIFICATIONS, notifications);
  return true;
};

// Session Operations
export const setCurrentUser = (user: User | null) => {
  if (user) {
    localStorage.setItem(DB_KEYS.CURRENT_USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(DB_KEYS.CURRENT_USER);
  }
};

export const getCurrentUser = (): User | null => {
  const user = localStorage.getItem(DB_KEYS.CURRENT_USER);
  return user ? JSON.parse(user) : null;
};

export const setAdminSession = (session: { userId: string; username: string } | null) => {
  if (session) {
    localStorage.setItem(DB_KEYS.ADMIN_SESSION, JSON.stringify(session));
  } else {
    localStorage.removeItem(DB_KEYS.ADMIN_SESSION);
  }
};

export const getAdminSession = () => {
  const session = localStorage.getItem(DB_KEYS.ADMIN_SESSION);
  return session ? JSON.parse(session) : null;
};

export const setSuperAdminSession = (session: { isLoggedIn: boolean; loginTime: string } | null) => {
  if (session) {
    localStorage.setItem(DB_KEYS.SUPER_ADMIN_SESSION, JSON.stringify(session));
  } else {
    localStorage.removeItem(DB_KEYS.SUPER_ADMIN_SESSION);
  }
};

export const getSuperAdminSession = () => {
  const session = localStorage.getItem(DB_KEYS.SUPER_ADMIN_SESSION);
  return session ? JSON.parse(session) : null;
};

// Clear all data (for testing)
export const clearAllData = () => {
  Object.values(DB_KEYS).forEach(key => localStorage.removeItem(key));
  initializeDatabase();
};
