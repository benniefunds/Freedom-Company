import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as db from '@/services/database';
import { ArrowLeft, Filter, Wallet, TrendingUp, Users, Gift, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';

interface TransactionHistoryPageProps {
  onNavigate: (page: string) => void;
}

export default function TransactionHistoryPage({ onNavigate }: TransactionHistoryPageProps) {
  const { user } = useAuth();
  const [filter, setFilter] = useState<string>('all');

  if (!user) return null;

  const allTransactions = db.getUserTransactions(user.id);
  
  const filteredTransactions = filter === 'all' 
    ? allTransactions 
    : allTransactions.filter(t => t.type === filter);

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'deposit': return <ArrowDownCircle className="w-5 h-5 text-green-600" />;
      case 'withdrawal': return <ArrowUpCircle className="w-5 h-5 text-red-600" />;
      case 'investment': return <TrendingUp className="w-5 h-5 text-blue-600" />;
      case 'profit': return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'referral': return <Users className="w-5 h-5 text-orange-600" />;
      case 'admin_add': return <Gift className="w-5 h-5 text-purple-600" />;
      case 'admin_deduct': return <Wallet className="w-5 h-5 text-red-600" />;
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

  const getAmountColor = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'profit':
      case 'referral':
      case 'admin_add':
        return 'text-green-600';
      case 'withdrawal':
      case 'investment':
      case 'admin_deduct':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getAmountPrefix = (type: string) => {
    switch (type) {
      case 'deposit':
      case 'profit':
      case 'referral':
      case 'admin_add':
        return '+';
      case 'withdrawal':
      case 'investment':
      case 'admin_deduct':
        return '-';
      default:
        return '';
    }
  };

  const filterOptions = [
    { value: 'all', label: 'All' },
    { value: 'deposit', label: 'Deposits' },
    { value: 'withdrawal', label: 'Withdrawals' },
    { value: 'investment', label: 'Investments' },
    { value: 'profit', label: 'Profits' },
    { value: 'referral', label: 'Referrals' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-white/20 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Transaction History</h1>
            <p className="text-xs text-blue-100">View all your transactions</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Filter */}
        <div className="bg-white rounded-xl p-3 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">Filter by type</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  filter === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Transactions List */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold">
              {filter === 'all' ? 'All Transactions' : `${filterOptions.find(o => o.value === filter)?.label}`}
            </h3>
            <p className="text-sm text-gray-500">
              {filteredTransactions.length} transaction{filteredTransactions.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="divide-y divide-gray-100">
            {filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Wallet className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No transactions found</p>
              </div>
            ) : (
              filteredTransactions.map((trx) => (
                <div key={trx.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                        {getTransactionIcon(trx.type)}
                      </div>
                      <div>
                        <p className="font-medium text-sm capitalize">{trx.type}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(trx.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold text-sm ${getAmountColor(trx.type)}`}>
                        {getAmountPrefix(trx.type)}₱{trx.amount.toLocaleString()}
                      </p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(trx.status)}`}>
                        {trx.status}
                      </span>
                    </div>
                  </div>
                  {trx.description && (
                    <p className="text-xs text-gray-600 mt-2 ml-13 pl-13">
                      {trx.description}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
