import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as db from '@/services/database';
import { toast } from 'sonner';
import { ArrowLeft, Clock, Info } from 'lucide-react';
import type { InvestmentPlan } from '@/types';

interface InvestmentPlansPageProps {
  onNavigate: (page: string) => void;
}

export default function InvestmentPlansPage({ onNavigate }: InvestmentPlansPageProps) {
  const { user, refreshUser } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<InvestmentPlan | null>(null);
  const [amount, setAmount] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  if (!user) return null;

  const plans = db.getPlans();

  const handleInvest = () => {
    if (!selectedPlan || !amount) return;

    const investAmount = parseFloat(amount);
    if (isNaN(investAmount) || investAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (investAmount < selectedPlan.minAmount || investAmount > selectedPlan.maxAmount) {
      toast.error(`Amount must be between ₱${selectedPlan.minAmount.toLocaleString()} and ₱${selectedPlan.maxAmount.toLocaleString()}`);
      return;
    }

    if (user.balance < investAmount) {
      toast.error('Insufficient balance. Please deposit first.');
      return;
    }

    setShowConfirm(true);
  };

  const confirmInvestment = () => {
    if (!selectedPlan) return;

    const investAmount = parseFloat(amount);
    const expectedReturn = investAmount + (investAmount * selectedPlan.profitPercent / 100);

    // Create investment
    db.createInvestment({
      userId: user.id,
      planId: selectedPlan.id,
      planName: selectedPlan.name,
      amount: investAmount,
      profitPercent: selectedPlan.profitPercent,
      durationHours: selectedPlan.durationHours,
      expectedReturn
    });

    // Deduct balance
    db.updateUser(user.id, { balance: user.balance - investAmount });

    // Create transaction
    db.createTransaction({
      userId: user.id,
      type: 'investment',
      amount: investAmount,
      status: 'approved',
      description: `Investment in ${selectedPlan.name}`
    });

    toast.success(`Successfully invested ₱${investAmount.toLocaleString()} in ${selectedPlan.name}!`);
    refreshUser();
    setSelectedPlan(null);
    setAmount('');
    setShowConfirm(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-white/20 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Investment Plans</h1>
            <p className="text-xs text-blue-100">Choose a plan and start earning</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Balance Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Available Balance</p>
          <p className="text-2xl font-bold text-blue-600">₱{user.balance.toLocaleString()}</p>
        </div>

        {/* Plans */}
        <div className="space-y-3">
          {plans.map((plan) => (
            <div 
              key={plan.id}
              onClick={() => {
                setSelectedPlan(plan);
                setAmount('');
                setShowConfirm(false);
              }}
              className={`bg-white rounded-xl p-4 shadow-sm cursor-pointer transition-all ${
                selectedPlan?.id === plan.id ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
              }`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold text-lg">{plan.name}</h3>
                  <p className="text-sm text-gray-600">{plan.description}</p>
                </div>
                <div className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  <span className="font-bold">{plan.profitPercent}%</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="bg-gray-50 rounded-lg p-2">
                  <p className="text-xs text-gray-500">Min Investment</p>
                  <p className="font-semibold">₱{plan.minAmount.toLocaleString()}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2">
                  <p className="text-xs text-gray-500">Max Investment</p>
                  <p className="font-semibold">₱{plan.maxAmount.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center text-sm text-blue-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>Returns in {plan.durationHours} hours</span>
              </div>
            </div>
          ))}
        </div>

        {/* Investment Form */}
        {selectedPlan && !showConfirm && (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <h3 className="font-bold mb-3">Invest in {selectedPlan.name}</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Investment Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₱</span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder={`${selectedPlan.minAmount.toLocaleString()} - ${selectedPlan.maxAmount.toLocaleString()}`}
                    className="w-full border border-gray-300 rounded-lg py-3 pl-8 pr-4 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Min: ₱{selectedPlan.minAmount.toLocaleString()} - Max: ₱{selectedPlan.maxAmount.toLocaleString()}
                </p>
              </div>

              {amount && (
                <div className="bg-green-50 rounded-lg p-3">
                  <p className="text-sm text-gray-600">Expected Return</p>
                  <p className="text-xl font-bold text-green-600">
                    ₱{Math.floor(parseFloat(amount) * (1 + selectedPlan.profitPercent / 100)).toLocaleString()}
                  </p>
                  <p className="text-xs text-green-600">
                    Profit: ₱{Math.floor(parseFloat(amount) * selectedPlan.profitPercent / 100).toLocaleString()} ({selectedPlan.profitPercent}%)
                  </p>
                </div>
              )}

              <button
                onClick={handleInvest}
                disabled={!amount || parseFloat(amount) > user.balance}
                className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {parseFloat(amount) > user.balance ? 'Insufficient Balance' : 'Invest Now'}
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Dialog */}
        {showConfirm && selectedPlan && (
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Info className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="font-bold text-lg">Confirm Investment</h3>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Plan:</span>
                <span className="font-semibold">{selectedPlan.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">₱{parseFloat(amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Profit:</span>
                <span className="font-semibold text-green-600">{selectedPlan.profitPercent}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Expected Return:</span>
                <span className="font-semibold text-green-600">
                  ₱{Math.floor(parseFloat(amount) * (1 + selectedPlan.profitPercent / 100)).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Duration:</span>
                <span className="font-semibold">{selectedPlan.durationHours} hours</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirm(false)}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmInvestment}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-colors"
              >
                Confirm
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
