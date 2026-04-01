import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Users, 
  Wallet, 
  Settings, 
  TrendingUp,
  CheckCircle,
  XCircle,
  LogOut,
  Search,
  Plus,
  Edit,
  Trash2,
  Building,
  Smartphone,
  MessageCircle,
  BarChart3,
  RefreshCw,
  DollarSign
} from 'lucide-react';
import * as db from '@/services/database';
import type { User, Deposit, Withdrawal, InvestmentPlan } from '@/types';

interface SuperAdminPanelProps {
  onNavigate: (page: string) => void;
}

export default function SuperAdminPanel({ onNavigate }: SuperAdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'users' | 'deposits' | 'withdrawals' | 'plans' | 'settings' | 'transactions'>('dashboard');
  const [users, setUsers] = useState<User[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [plans, setPlans] = useState<InvestmentPlan[]>([]);
  const [transactions, setTransactions] = useState<ReturnType<typeof db.getTransactions>>([]);
  const [settings, setSettings] = useState(db.getSettings());
  const [searchQuery, setSearchQuery] = useState('');
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<InvestmentPlan | null>(null);

  // Form states for new/edit plan
  const [planForm, setPlanForm] = useState({
    name: '',
    minAmount: '',
    maxAmount: '',
    profitPercent: '',
    durationHours: '8',
    description: ''
  });

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    setUsers(db.getUsers());
    setDeposits(db.getPendingDeposits());
    setWithdrawals(db.getPendingWithdrawals());
    setPlans(db.getPlans());
    setTransactions(db.getTransactions().slice(0, 100));
    setSettings(db.getSettings());
  };

  const handleLogout = () => {
    db.setSuperAdminSession(null);
    toast.success('Logged out successfully');
    onNavigate('landing');
  };

  const handleApproveDeposit = (depositId: string) => {
    db.approveDeposit(depositId, 'Approved by super admin');
    toast.success('Deposit approved');
    loadData();
  };

  const handleRejectDeposit = (depositId: string) => {
    db.rejectDeposit(depositId, 'Rejected by super admin');
    toast.success('Deposit rejected');
    loadData();
  };

  const handleApproveWithdrawal = (withdrawalId: string) => {
    db.approveWithdrawal(withdrawalId, 'Approved by super admin');
    toast.success('Withdrawal approved');
    loadData();
  };

  const handleRejectWithdrawal = (withdrawalId: string) => {
    db.rejectWithdrawal(withdrawalId, 'Rejected by super admin');
    toast.success('Withdrawal rejected');
    loadData();
  };

  const handleToggleUserStatus = (userId: string, isActive: boolean) => {
    db.updateUser(userId, { isActive: !isActive });
    toast.success(`User ${isActive ? 'disabled' : 'enabled'}`);
    loadData();
  };

  const handleSavePlan = () => {
    if (!planForm.name || !planForm.minAmount || !planForm.maxAmount || !planForm.profitPercent) {
      toast.error('Please fill in all required fields');
      return;
    }

    const planData = {
      name: planForm.name,
      minAmount: parseFloat(planForm.minAmount),
      maxAmount: parseFloat(planForm.maxAmount),
      profitPercent: parseFloat(planForm.profitPercent),
      durationHours: parseInt(planForm.durationHours),
      description: planForm.description
    };

    if (editingPlan) {
      db.updatePlan(editingPlan.id, planData);
      toast.success('Plan updated successfully');
    } else {
      db.createPlan(planData);
      toast.success('Plan created successfully');
    }

    setShowPlanModal(false);
    setEditingPlan(null);
    setPlanForm({ name: '', minAmount: '', maxAmount: '', profitPercent: '', durationHours: '8', description: '' });
    loadData();
  };

  const handleDeletePlan = (planId: string) => {
    if (confirm('Are you sure you want to delete this plan?')) {
      db.deletePlan(planId);
      toast.success('Plan deleted');
      loadData();
    }
  };

  const handleSaveSettings = () => {
    db.updateSettings(settings);
    toast.success('System settings saved');
    loadData();
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Statistics
  const allDeposits = db.getDeposits();
  const allWithdrawals = db.getWithdrawals();
  
  const stats = {
    totalUsers: users.length,
    activeUsers: users.filter(u => u.isActive).length,
    totalBalance: users.reduce((sum, u) => sum + u.balance, 0),
    pendingDeposits: deposits.length,
    pendingWithdrawals: withdrawals.length,
    totalDeposits: allDeposits.filter(d => d.status === 'approved').reduce((sum, d) => sum + d.amount, 0),
    totalWithdrawals: allWithdrawals.filter(w => w.status === 'approved').reduce((sum, w) => sum + w.amount, 0),
    totalInvestments: db.getInvestments().filter(i => i.status === 'active').length,
    totalProfitPaid: db.getInvestments().filter(i => i.status === 'completed' && i.isPaid).reduce((sum, i) => sum + (i.expectedReturn - i.amount), 0)
  };

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'deposits', label: 'Deposits', icon: Wallet },
    { id: 'withdrawals', label: 'Withdrawals', icon: TrendingUp },
    { id: 'plans', label: 'Plans', icon: DollarSign },
    { id: 'transactions', label: 'Transactions', icon: RefreshCw },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate('landing')} className="p-2 hover:bg-white/20 rounded-lg">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold">Super Admin</h1>
              <p className="text-xs text-slate-400">System Overview</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 hover:bg-white/20 rounded-lg text-red-400"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 overflow-x-auto">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-3 whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-red-600 text-red-600'
                  : 'border-transparent text-gray-600 hover:text-gray-800'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Dashboard - Statistics Only */}
        {activeTab === 'dashboard' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Total Users</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalUsers.toLocaleString()}</p>
                <p className="text-xs text-green-600">{stats.activeUsers} active</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Total Balance</p>
                <p className="text-2xl font-bold text-green-600">₱{stats.totalBalance.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Pending Deposits</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingDeposits}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Pending Withdrawals</p>
                <p className="text-2xl font-bold text-red-600">{stats.pendingWithdrawals}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Total Deposits</p>
                <p className="text-2xl font-bold text-green-600">₱{stats.totalDeposits.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Total Withdrawals</p>
                <p className="text-2xl font-bold text-purple-600">₱{stats.totalWithdrawals.toLocaleString()}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Active Investments</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalInvestments}</p>
              </div>
              <div className="bg-white rounded-xl p-4 shadow-sm">
                <p className="text-sm text-gray-500">Profit Paid</p>
                <p className="text-2xl font-bold text-green-600">₱{stats.totalProfitPaid.toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-3">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setActiveTab('deposits')}
                  className="bg-yellow-500 text-white p-3 rounded-xl font-semibold hover:bg-yellow-600 transition-colors"
                >
                  Review Deposits ({stats.pendingDeposits})
                </button>
                <button 
                  onClick={() => setActiveTab('withdrawals')}
                  className="bg-red-500 text-white p-3 rounded-xl font-semibold hover:bg-red-600 transition-colors"
                >
                  Review Withdrawals ({stats.pendingWithdrawals})
                </button>
              </div>
            </div>
          </>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search users..."
                  className="w-full border border-gray-300 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {filteredUsers.map((user) => (
                <div key={user.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold">{user.fullName}</p>
                      <p className="text-sm text-gray-500">@{user.username}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">₱{user.balance.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        user.isActive ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                      }`}>
                        {user.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleToggleUserStatus(user.id, user.isActive)}
                      className={`text-xs px-2 py-1 rounded ${
                        user.isActive 
                          ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                          : 'bg-green-100 text-green-600 hover:bg-green-200'
                      }`}
                    >
                      {user.isActive ? 'Disable' : 'Enable'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Deposits */}
        {activeTab === 'deposits' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold">Pending Deposits ({deposits.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {deposits.length === 0 ? (
                <div className="p-4 text-center text-gray-500">No pending deposits</div>
              ) : (
                deposits.map((deposit) => (
                  <div key={deposit.id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold">{deposit.userName}</p>
                        <p className="text-sm text-gray-500">{deposit.method.toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-green-600">₱{deposit.amount.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(deposit.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    {deposit.proofImage && (
                      <img 
                        src={deposit.proofImage} 
                        alt="Proof" 
                        className="max-h-32 rounded-lg mb-2"
                      />
                    )}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveDeposit(deposit.id)}
                        className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectDeposit(deposit.id)}
                        className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Withdrawals */}
        {activeTab === 'withdrawals' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold">Pending Withdrawals ({withdrawals.length})</h3>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {withdrawals.length === 0 ? (
                <div className="p-4 text-center text-gray-500">No pending withdrawals</div>
              ) : (
                withdrawals.map((withdrawal) => (
                  <div key={withdrawal.id} className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <p className="font-semibold">{withdrawal.userName}</p>
                        <p className="text-sm text-gray-500">{withdrawal.method.toUpperCase()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-purple-600">₱{withdrawal.amount.toLocaleString()}</p>
                        <p className="text-xs text-gray-400">Fee: ₱{withdrawal.fee.toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2 mb-2">
                      <p className="text-xs text-gray-600">Account Details:</p>
                      <p className="text-sm">{withdrawal.accountDetails}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApproveWithdrawal(withdrawal.id)}
                        className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleRejectWithdrawal(withdrawal.id)}
                        className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Plans */}
        {activeTab === 'plans' && (
          <div className="space-y-4">
            <button
              onClick={() => {
                setEditingPlan(null);
                setPlanForm({ name: '', minAmount: '', maxAmount: '', profitPercent: '', durationHours: '8', description: '' });
                setShowPlanModal(true);
              }}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add New Plan
            </button>

            <div className="grid gap-3">
              {plans.map((plan) => (
                <div key={plan.id} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-bold">{plan.name}</h4>
                      <p className="text-sm text-gray-600">{plan.description}</p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingPlan(plan);
                          setPlanForm({
                            name: plan.name,
                            minAmount: plan.minAmount.toString(),
                            maxAmount: plan.maxAmount.toString(),
                            profitPercent: plan.profitPercent.toString(),
                            durationHours: plan.durationHours.toString(),
                            description: plan.description
                          });
                          setShowPlanModal(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeletePlan(plan.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="bg-gray-50 rounded-lg p-2">
                      <p className="text-gray-500">Amount</p>
                      <p className="font-semibold">₱{plan.minAmount.toLocaleString()} - ₱{plan.maxAmount.toLocaleString()}</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <p className="text-gray-500">Profit</p>
                      <p className="font-semibold text-green-600">{plan.profitPercent}%</p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-2">
                      <p className="text-gray-500">Duration</p>
                      <p className="font-semibold">{plan.durationHours}h</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transactions */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold">Recent Transactions</h3>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {transactions.map((trx) => (
                <div key={trx.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm capitalize">{trx.type}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(trx.createdAt).toLocaleString()}
                    </p>
                    {trx.description && (
                      <p className="text-xs text-gray-600">{trx.description}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      ['deposit', 'profit', 'referral', 'admin_add'].includes(trx.type)
                        ? 'text-green-600'
                        : 'text-red-600'
                    }`}>
                      {['deposit', 'profit', 'referral', 'admin_add'].includes(trx.type) ? '+' : '-'}
                      ₱{trx.amount.toLocaleString()}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      trx.status === 'approved' ? 'bg-green-100 text-green-600' :
                      trx.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-red-100 text-red-600'
                    }`}>
                      {trx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Settings */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl p-4 shadow-sm space-y-4">
            <h3 className="font-bold">System Settings</h3>
            
            {/* GCash Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold">GCash Settings</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">GCash Name</label>
                  <input
                    type="text"
                    value={settings.gcashName}
                    onChange={(e) => setSettings({...settings, gcashName: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">GCash Number</label>
                  <input
                    type="text"
                    value={settings.gcashNumber}
                    onChange={(e) => setSettings({...settings, gcashNumber: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Bank Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold">Bank Settings</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={settings.bankName}
                    onChange={(e) => setSettings({...settings, bankName: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Account Name</label>
                  <input
                    type="text"
                    value={settings.bankAccountName}
                    onChange={(e) => setSettings({...settings, bankAccountName: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={settings.bankAccountNumber}
                    onChange={(e) => setSettings({...settings, bankAccountNumber: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Withdrawal Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <h4 className="font-semibold mb-3">Withdrawal Settings</h4>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Withdrawal Fee (₱)</label>
                  <input
                    type="number"
                    value={settings.withdrawalFee}
                    onChange={(e) => setSettings({...settings, withdrawalFee: parseFloat(e.target.value) || 0})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Minimum Withdrawal (₱)</label>
                  <input
                    type="number"
                    value={settings.minWithdrawal}
                    onChange={(e) => setSettings({...settings, minWithdrawal: parseFloat(e.target.value) || 0})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Maximum Withdrawal (₱)</label>
                  <input
                    type="number"
                    value={settings.maxWithdrawal}
                    onChange={(e) => setSettings({...settings, maxWithdrawal: parseFloat(e.target.value) || 0})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Referral Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <h4 className="font-semibold mb-3">Referral Settings</h4>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Referral Bonus (₱)</label>
                <input
                  type="number"
                  value={settings.referralBonus}
                  onChange={(e) => setSettings({...settings, referralBonus: parseFloat(e.target.value) || 0})}
                  className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                />
              </div>
            </div>

            {/* WhatsApp Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold">WhatsApp Settings</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">WhatsApp Number</label>
                  <input
                    type="text"
                    value={settings.whatsappNumber}
                    onChange={(e) => setSettings({...settings, whatsappNumber: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">WhatsApp Group Link</label>
                  <input
                    type="text"
                    value={settings.whatsappGroupLink}
                    onChange={(e) => setSettings({...settings, whatsappGroupLink: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700"
            >
              Save All Settings
            </button>
          </div>
        )}
      </div>

      {/* Plan Modal */}
      {showPlanModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {editingPlan ? 'Edit Plan' : 'Add New Plan'}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Plan Name</label>
                <input
                  type="text"
                  value={planForm.name}
                  onChange={(e) => setPlanForm({...planForm, name: e.target.value})}
                  placeholder="e.g., Starter Plan"
                  className="w-full border border-gray-300 rounded-lg py-2 px-3"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Minimum Amount (₱)</label>
                <input
                  type="number"
                  value={planForm.minAmount}
                  onChange={(e) => setPlanForm({...planForm, minAmount: e.target.value})}
                  placeholder="5000"
                  className="w-full border border-gray-300 rounded-lg py-2 px-3"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Maximum Amount (₱)</label>
                <input
                  type="number"
                  value={planForm.maxAmount}
                  onChange={(e) => setPlanForm({...planForm, maxAmount: e.target.value})}
                  placeholder="10000"
                  className="w-full border border-gray-300 rounded-lg py-2 px-3"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Profit Percentage (%)</label>
                <input
                  type="number"
                  value={planForm.profitPercent}
                  onChange={(e) => setPlanForm({...planForm, profitPercent: e.target.value})}
                  placeholder="15"
                  className="w-full border border-gray-300 rounded-lg py-2 px-3"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Duration (Hours)</label>
                <input
                  type="number"
                  value={planForm.durationHours}
                  onChange={(e) => setPlanForm({...planForm, durationHours: e.target.value})}
                  placeholder="8"
                  className="w-full border border-gray-300 rounded-lg py-2 px-3"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Description</label>
                <textarea
                  value={planForm.description}
                  onChange={(e) => setPlanForm({...planForm, description: e.target.value})}
                  placeholder="Plan description..."
                  className="w-full border border-gray-300 rounded-lg py-2 px-3 resize-none"
                  rows={3}
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowPlanModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePlan}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
