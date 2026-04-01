import { useState, useEffect } from 'react';
import * as db from '@/services/database';
import { toast } from 'sonner';
import { 
  ArrowLeft, 
  Wallet, 
  Settings, 
  MessageSquare, 
  History,
  Building,
  Smartphone,
  LogOut,
  TrendingUp,
  Check,
  X,
  Plus,
  Minus,
  MessageCircle
} from 'lucide-react';

interface UserAdminPanelProps {
  onNavigate: (page: string) => void;
}

export default function UserAdminPanel({ onNavigate }: UserAdminPanelProps) {
  const [adminSession, setAdminSession] = useState<ReturnType<typeof db.getAdminSession>>(null);
  const [user, setUser] = useState<ReturnType<typeof db.getUserById>>(undefined);
  const [activeTab, setActiveTab] = useState<'deposits' | 'withdrawals' | 'settings' | 'chat' | 'history' | 'balance'>('deposits');
  
  // Data states
  const [deposits, setDeposits] = useState<ReturnType<typeof db.getUserDeposits>>([]);
  const [withdrawals, setWithdrawals] = useState<ReturnType<typeof db.getUserWithdrawals>>([]);
  const [transactions, setTransactions] = useState<ReturnType<typeof db.getUserTransactions>>([]);
  const [messages, setMessages] = useState<ReturnType<typeof db.getChatMessages>>([]);
  const [newMessage, setNewMessage] = useState('');
  
  // Balance adjustment states
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceReason, setBalanceReason] = useState('');
  
  // Settings states - per-user
  const [localWithdrawalFee, setLocalWithdrawalFee] = useState('50');
  const [localMinWithdrawal, setLocalMinWithdrawal] = useState('500');
  const [localMaxWithdrawal, setLocalMaxWithdrawal] = useState('50000');
  const [localGcashName, setLocalGcashName] = useState('');
  const [localGcashNumber, setLocalGcashNumber] = useState('');
  const [localBankName, setLocalBankName] = useState('');
  const [localBankAccountName, setLocalBankAccountName] = useState('');
  const [localBankAccountNumber, setLocalBankAccountNumber] = useState('');
  const [localWhatsappNumber, setLocalWhatsappNumber] = useState('');
  const [localWhatsappGroupLink, setLocalWhatsappGroupLink] = useState('');

  useEffect(() => {
    const session = db.getAdminSession();
    if (!session) {
      toast.error('Please login first');
      onNavigate('mainadmin-login');
      return;
    }
    setAdminSession(session);
    
    const userData = db.getUserById(session.userId);
    if (userData) {
      setUser(userData);
      loadUserData(userData.id);
      // Load user-specific settings
      const settings = db.getUserSettings(userData.id);
      setLocalWithdrawalFee(settings.withdrawalFee.toString());
      setLocalMinWithdrawal(settings.minWithdrawal.toString());
      setLocalMaxWithdrawal(settings.maxWithdrawal.toString());
      setLocalGcashName(settings.gcashName);
      setLocalGcashNumber(settings.gcashNumber);
      setLocalBankName(settings.bankName);
      setLocalBankAccountName(settings.bankAccountName);
      setLocalBankAccountNumber(settings.bankAccountNumber);
      setLocalWhatsappNumber(settings.whatsappNumber || '');
      setLocalWhatsappGroupLink(settings.whatsappGroupLink || '');
    }
  }, []);

  const loadUserData = (userId: string) => {
    setDeposits(db.getUserDeposits(userId));
    setWithdrawals(db.getUserWithdrawals(userId));
    setTransactions(db.getUserTransactions(userId));
    setMessages(db.getChatMessages(userId));
  };

  const handleLogout = () => {
    db.setAdminSession(null);
    toast.success('Logged out');
    onNavigate('landing');
  };

  // Deposit Actions
  const handleApproveDeposit = (depositId: string) => {
    db.approveDeposit(depositId, 'Approved by user admin');
    toast.success('Deposit approved');
    if (user) loadUserData(user.id);
  };

  const handleRejectDeposit = (depositId: string) => {
    db.rejectDeposit(depositId, 'Rejected by user admin');
    toast.success('Deposit rejected');
    if (user) loadUserData(user.id);
  };

  // Withdrawal Actions
  const handleApproveWithdrawal = (withdrawalId: string) => {
    db.approveWithdrawal(withdrawalId, 'Approved by user admin');
    toast.success('Withdrawal approved');
    if (user) loadUserData(user.id);
  };

  const handleRejectWithdrawal = (withdrawalId: string) => {
    db.rejectWithdrawal(withdrawalId, 'Rejected by user admin');
    toast.success('Withdrawal rejected');
    if (user) loadUserData(user.id);
  };

  // Chat
  const handleSendMessage = () => {
    if (!newMessage.trim() || !user) return;
    db.sendChatMessage(user.id, newMessage, 'admin');
    setMessages(db.getChatMessages(user.id));
    setNewMessage('');
  };

  // Settings - per-user
  const handleSaveSettings = () => {
    if (!user) return;
    const updatedSettings = db.updateUserSettings(user.id, {
      gcashName: localGcashName,
      gcashNumber: localGcashNumber,
      bankName: localBankName,
      bankAccountName: localBankAccountName,
      bankAccountNumber: localBankAccountNumber,
      withdrawalFee: parseFloat(localWithdrawalFee) || 50,
      minWithdrawal: parseFloat(localMinWithdrawal) || 500,
      maxWithdrawal: parseFloat(localMaxWithdrawal) || 50000,
      whatsappNumber: localWhatsappNumber,
      whatsappGroupLink: localWhatsappGroupLink
    });
    if (updatedSettings) {
      toast.success('Settings saved successfully');
    }
  };

  // Balance Adjustment
  const handleAddBalance = () => {
    if (!user || !balanceAmount || parseFloat(balanceAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    const amount = parseFloat(balanceAmount);
    const reason = balanceReason.trim() || 'Admin addition';
    db.addToBalance(user.id, amount, reason);
    setUser(db.getUserById(user.id));
    loadUserData(user.id);
    setBalanceAmount('');
    setBalanceReason('');
    toast.success(`Added ₱${amount.toLocaleString()} to balance`);
  };

  const handleSubtractBalance = () => {
    if (!user || !balanceAmount || parseFloat(balanceAmount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    const amount = parseFloat(balanceAmount);
    if (amount > user.balance) {
      toast.error('Insufficient balance');
      return;
    }
    const reason = balanceReason.trim() || 'Admin deduction';
    db.subtractFromBalance(user.id, amount, reason);
    setUser(db.getUserById(user.id));
    loadUserData(user.id);
    setBalanceAmount('');
    setBalanceReason('');
    toast.success(`Subtracted ₱${amount.toLocaleString()} from balance`);
  };

  if (!user || !adminSession) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const pendingWithdrawals = withdrawals.filter(w => w.status === 'pending');

  const tabs = [
    { id: 'deposits', label: `Deposits (${pendingDeposits.length})`, icon: Wallet },
    { id: 'withdrawals', label: `Withdrawals (${pendingWithdrawals.length})`, icon: TrendingUp },
    { id: 'balance', label: 'Balance', icon: Plus },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'history', label: 'History', icon: History }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-purple-700 to-indigo-800 text-white p-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => onNavigate('landing')} className="p-2 hover:bg-white/20 rounded-lg">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold">My Admin Panel</h1>
              <p className="text-xs text-purple-200">@{user.username}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 hover:bg-white/20 rounded-lg text-red-300"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
        
        {/* Balance Card */}
        <div className="mt-3 bg-white/10 rounded-lg p-3 flex items-center justify-between">
          <div>
            <p className="text-xs text-purple-200">Current Balance</p>
            <p className="text-2xl font-bold">₱{user.balance.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-purple-200">Referral Earnings</p>
            <p className="text-lg font-bold text-green-400">₱{user.referralEarnings.toLocaleString()}</p>
          </div>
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
                  ? 'border-purple-600 text-purple-600'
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
        {/* Deposits Tab */}
        {activeTab === 'deposits' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-2">Pending Deposits</h3>
              <p className="text-sm text-gray-500">{pendingDeposits.length} pending approval</p>
            </div>
            
            {pendingDeposits.length === 0 ? (
              <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No pending deposits</p>
              </div>
            ) : (
              pendingDeposits.map((deposit) => (
                <div key={deposit.id} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-lg">₱{deposit.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">{deposit.method.toUpperCase()}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(deposit.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium">
                      Pending
                    </span>
                  </div>
                  
                  {deposit.proofImage && (
                    <img 
                      src={deposit.proofImage} 
                      alt="Payment Proof" 
                      className="w-full max-h-48 object-contain rounded-lg mb-3 bg-gray-100"
                    />
                  )}
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveDeposit(deposit.id)}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectDeposit(deposit.id)}
                      className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* All Deposits History */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-bold">All Deposits</h3>
              </div>
              <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                {deposits.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">No deposits yet</div>
                ) : (
                  deposits.map((deposit) => (
                    <div key={deposit.id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">₱{deposit.amount.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{deposit.method.toUpperCase()}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        deposit.status === 'approved' ? 'bg-green-100 text-green-600' :
                        deposit.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {deposit.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Withdrawals Tab */}
        {activeTab === 'withdrawals' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-2">Pending Withdrawals</h3>
              <p className="text-sm text-gray-500">{pendingWithdrawals.length} pending approval</p>
            </div>
            
            {pendingWithdrawals.length === 0 ? (
              <div className="bg-white rounded-xl p-8 shadow-sm text-center text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No pending withdrawals</p>
              </div>
            ) : (
              pendingWithdrawals.map((withdrawal) => (
                <div key={withdrawal.id} className="bg-white rounded-xl p-4 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-lg">₱{withdrawal.amount.toLocaleString()}</p>
                      <p className="text-sm text-gray-500">{withdrawal.method.toUpperCase()}</p>
                      <p className="text-xs text-gray-400">Fee: ₱{withdrawal.fee.toLocaleString()}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(withdrawal.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full text-xs font-medium">
                      Pending
                    </span>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <p className="text-xs text-gray-500 mb-1">Account Details:</p>
                    <p className="text-sm">{withdrawal.accountDetails}</p>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveWithdrawal(withdrawal.id)}
                      className="flex-1 bg-green-500 text-white py-2 rounded-lg font-semibold hover:bg-green-600 flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4" />
                      Approve
                    </button>
                    <button
                      onClick={() => handleRejectWithdrawal(withdrawal.id)}
                      className="flex-1 bg-red-500 text-white py-2 rounded-lg font-semibold hover:bg-red-600 flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4" />
                      Reject
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* All Withdrawals History */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-bold">All Withdrawals</h3>
              </div>
              <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
                {withdrawals.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">No withdrawals yet</div>
                ) : (
                  withdrawals.map((withdrawal) => (
                    <div key={withdrawal.id} className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-medium">₱{withdrawal.amount.toLocaleString()}</p>
                        <p className="text-xs text-gray-500">{withdrawal.method.toUpperCase()}</p>
                      </div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        withdrawal.status === 'approved' ? 'bg-green-100 text-green-600' :
                        withdrawal.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-red-100 text-red-600'
                      }`}>
                        {withdrawal.status}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Balance Tab */}
        {activeTab === 'balance' && (
          <div className="space-y-4">
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-2">Adjust Balance</h3>
              <p className="text-sm text-gray-500">Add or subtract from your account balance</p>
            </div>
            
            <div className="bg-white rounded-xl p-4 shadow-sm space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Amount (₱)</label>
                <input
                  type="number"
                  value={balanceAmount}
                  onChange={(e) => setBalanceAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full border border-gray-300 rounded-lg py-3 px-3 text-lg focus:outline-none focus:border-purple-500"
                />
              </div>
              
              <div>
                <label className="block text-sm text-gray-600 mb-1">Reason (optional)</label>
                <input
                  type="text"
                  value={balanceReason}
                  onChange={(e) => setBalanceReason(e.target.value)}
                  placeholder="e.g., Bonus, Correction, etc."
                  className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleAddBalance}
                  disabled={!balanceAmount || parseFloat(balanceAmount) <= 0}
                  className="flex-1 bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Balance
                </button>
                <button
                  onClick={handleSubtractBalance}
                  disabled={!balanceAmount || parseFloat(balanceAmount) <= 0 || !user || parseFloat(balanceAmount) > user.balance}
                  className="flex-1 bg-red-500 text-white py-3 rounded-xl font-bold hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Minus className="w-5 h-5" />
                  Subtract
                </button>
              </div>
            </div>
            
            {/* Current Balance Card */}
            <div className="bg-gradient-to-r from-purple-600 to-indigo-700 rounded-xl p-4 text-white">
              <p className="text-sm text-purple-200">Current Balance</p>
              <p className="text-3xl font-bold">₱{user.balance.toLocaleString()}</p>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-xl p-4 shadow-sm space-y-4">
            <h3 className="font-bold">Payment Settings</h3>
            <p className="text-xs text-gray-500">These settings apply only to your account</p>
            
            {/* GCash Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Smartphone className="w-5 h-5 text-blue-600" />
                <h4 className="font-semibold">GCash Details</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">GCash Name</label>
                  <input
                    type="text"
                    value={localGcashName}
                    onChange={(e) => setLocalGcashName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">GCash Number</label>
                  <input
                    type="text"
                    value={localGcashNumber}
                    onChange={(e) => setLocalGcashNumber(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* Bank Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Building className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold">Bank Details</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Bank Name</label>
                  <input
                    type="text"
                    value={localBankName}
                    onChange={(e) => setLocalBankName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Account Name</label>
                  <input
                    type="text"
                    value={localBankAccountName}
                    onChange={(e) => setLocalBankAccountName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Account Number</label>
                  <input
                    type="text"
                    value={localBankAccountNumber}
                    onChange={(e) => setLocalBankAccountNumber(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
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
                    value={localWithdrawalFee}
                    onChange={(e) => setLocalWithdrawalFee(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Minimum Withdrawal (₱)</label>
                  <input
                    type="number"
                    value={localMinWithdrawal}
                    onChange={(e) => setLocalMinWithdrawal(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Maximum Withdrawal (₱)</label>
                  <input
                    type="number"
                    value={localMaxWithdrawal}
                    onChange={(e) => setLocalMaxWithdrawal(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>
            </div>

            {/* WhatsApp Settings */}
            <div className="border border-gray-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <MessageCircle className="w-5 h-5 text-green-600" />
                <h4 className="font-semibold">WhatsApp Contact Settings</h4>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">WhatsApp Number (for contact)</label>
                  <input
                    type="text"
                    value={localWhatsappNumber}
                    onChange={(e) => setLocalWhatsappNumber(e.target.value)}
                    placeholder="e.g., +639171234567"
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Users will use this to contact you via WhatsApp</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-600 mb-1">WhatsApp Group Link</label>
                  <input
                    type="text"
                    value={localWhatsappGroupLink}
                    onChange={(e) => setLocalWhatsappGroupLink(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full border border-gray-300 rounded-lg py-2 px-3 text-sm focus:outline-none focus:border-purple-500"
                  />
                  <p className="text-xs text-gray-500 mt-1">Link to your WhatsApp group for users to join</p>
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveSettings}
              className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors"
            >
              Save Settings
            </button>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === 'chat' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden flex flex-col" style={{ height: '500px' }}>
            <div className="p-4 border-b border-gray-100 bg-purple-50">
              <h3 className="font-bold">Support Chat</h3>
              <p className="text-xs text-gray-500">Private conversation</p>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {messages.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2" />
                  <p>No messages yet</p>
                  <p className="text-sm">Start a conversation</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-xl px-3 py-2 ${
                        msg.sender === 'admin'
                          ? 'bg-purple-600 text-white rounded-br-md'
                          : 'bg-white text-gray-800 border border-gray-200 rounded-bl-md'
                      }`}
                    >
                      <p className="text-sm">{msg.message}</p>
                      <p className={`text-xs mt-1 ${msg.sender === 'admin' ? 'text-purple-200' : 'text-gray-400'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded-lg py-2 px-3 focus:outline-none focus:border-purple-500"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-bold">Transaction History</h3>
              <p className="text-sm text-gray-500">{transactions.length} total transactions</p>
            </div>
            <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
              {transactions.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <History className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No transactions yet</p>
                </div>
              ) : (
                transactions.map((trx) => (
                  <div key={trx.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm capitalize">{trx.type}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(trx.createdAt).toLocaleString()}
                        </p>
                        {trx.description && (
                          <p className="text-xs text-gray-600 mt-1">{trx.description}</p>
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
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
