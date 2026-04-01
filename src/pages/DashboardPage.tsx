import { useEffect, useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as db from '@/services/database';
import { 
  Wallet, 
  TrendingUp, 
  Users, 
  Clock, 
  ChevronRight,
  Gift
} from 'lucide-react';
import type { UserInvestment, Transaction } from '@/types';

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { user, refreshUser } = useAuth();
  const [activeInvestments, setActiveInvestments] = useState<UserInvestment[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);
  const [countdowns, setCountdowns] = useState<Record<string, string>>({});
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load investments
  useEffect(() => {
    if (user) {
      refreshUser();
      loadInvestments();
    }
  }, [user]);

  const loadInvestments = () => {
    if (!user) return;
    // Process any completed investments
    db.processCompletedInvestments(user.id);
    const investments = db.getActiveInvestments(user.id);
    setActiveInvestments(investments);
    const transactions = db.getUserTransactions(user.id).slice(0, 5);
    setRecentTransactions(transactions);
  };

  // Countdown timer
  useEffect(() => {
    if (activeInvestments.length === 0) return;

    const updateCountdowns = () => {
      const newCountdowns: Record<string, string> = {};
      let hasCompleted = false;

      activeInvestments.forEach(inv => {
        const endTime = new Date(inv.endTime).getTime();
        const now = new Date().getTime();
        const diff = endTime - now;
        
        if (diff > 0) {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          newCountdowns[inv.id] = `${hours}h ${minutes}m ${seconds}s`;
        } else {
          newCountdowns[inv.id] = 'Completed!';
          hasCompleted = true;
        }
      });

      setCountdowns(newCountdowns);

      // Refresh if any completed
      if (hasCompleted) {
        loadInvestments();
        refreshUser();
      }
    };

    // Initial update
    updateCountdowns();

    // Set interval
    intervalRef.current = setInterval(updateCountdowns, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [activeInvestments, user]);

  if (!user) return null;

  const quickActions = [
    { 
      icon: <TrendingUp className="w-6 h-6" />, 
      label: 'Invest', 
      color: 'bg-blue-500',
      onClick: () => onNavigate('investments')
    },
    { 
      icon: <Wallet className="w-6 h-6" />, 
      label: 'Deposit', 
      color: 'bg-green-500',
      onClick: () => onNavigate('deposit')
    },
    { 
      icon: <Gift className="w-6 h-6" />, 
      label: 'Withdraw', 
      color: 'bg-purple-500',
      onClick: () => onNavigate('withdrawal')
    },
    { 
      icon: <Users className="w-6 h-6" />, 
      label: 'Refer', 
      color: 'bg-orange-500',
      onClick: () => onNavigate('referrals')
    }
  ];

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <Wallet className="w-5 h-5 text-green-600" />;
      case 'withdrawal': return <Gift className="w-5 h-5 text-purple-600" />;
      case 'investment': return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'profit': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'referral': return <Users className="w-5 h-5 text-orange-600" />;
      default: return <Wallet className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'rejected': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="flex flex-col items-center"
          >
            <div className={`${action.color} text-white p-3 rounded-xl mb-1`}>
              {action.icon}
            </div>
            <span className="text-xs font-medium text-gray-700">{action.label}</span>
          </button>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Total Invested</p>
          <p className="text-lg font-bold text-blue-600">
            ₱{activeInvestments.reduce((sum, inv) => sum + inv.amount, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Active Investments</p>
          <p className="text-lg font-bold text-purple-600">{activeInvestments.length}</p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Expected Returns</p>
          <p className="text-lg font-bold text-green-600">
            ₱{activeInvestments.reduce((sum, inv) => sum + inv.expectedReturn, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl shadow-sm">
          <p className="text-xs text-gray-500 mb-1">Referral Earnings</p>
          <p className="text-lg font-bold text-orange-600">
            ₱{user.referralEarnings.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Active Investments */}
      {activeInvestments.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-600" />
              Active Investments
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {activeInvestments.map((inv) => (
              <div key={inv.id} className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-sm">{inv.planName}</p>
                    <p className="text-xs text-gray-500">
                      Invested: ₱{inv.amount.toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-green-600">
                      +₱{(inv.expectedReturn - inv.amount).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Return: ₱{inv.expectedReturn.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-600">Time Remaining</p>
                  <p className="text-lg font-bold text-blue-600 font-mono">
                    {countdowns[inv.id] || 'Loading...'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold">Recent Transactions</h3>
          <button 
            onClick={() => onNavigate('transactions')}
            className="text-blue-600 text-sm flex items-center"
          >
            View All <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {recentTransactions.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <p>No transactions yet</p>
            </div>
          ) : (
            recentTransactions.map((trx) => (
              <div key={trx.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                    {getTransactionIcon(trx.type)}
                  </div>
                  <div>
                    <p className="font-medium text-sm capitalize">{trx.type}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(trx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold text-sm ${trx.type === 'withdrawal' || trx.type === 'investment' ? 'text-red-600' : 'text-green-600'}`}>
                    {trx.type === 'withdrawal' || trx.type === 'investment' ? '-' : '+'}₱{trx.amount.toLocaleString()}
                  </p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(trx.status)}`}>
                    {trx.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Referral Banner */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold text-lg">Refer & Earn</p>
            <p className="text-sm text-orange-100">
              Get ₱2,000 for every friend you invite!
            </p>
          </div>
          <button
            onClick={() => onNavigate('referrals')}
            className="bg-white text-orange-600 px-4 py-2 rounded-lg font-semibold text-sm"
          >
            Invite
          </button>
        </div>
      </div>
    </div>
  );
}
