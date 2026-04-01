import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as db from '@/services/database';
import { toast } from 'sonner';
import { ArrowLeft, Wallet, Building, AlertCircle, Info } from 'lucide-react';

interface WithdrawalPageProps {
  onNavigate: (page: string) => void;
}

export default function WithdrawalPage({ onNavigate }: WithdrawalPageProps) {
  const { user, refreshUser } = useAuth();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'bank'>('gcash');
  const [accountDetails, setAccountDetails] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) return null;

  // Use user-specific settings for withdrawal limits and fees
  const userSettings = db.getUserSettings(user.id);
  const fee = userSettings.withdrawalFee;
  const netAmount = amount ? parseFloat(amount) - fee : 0;

  const handleSubmit = () => {
    if (!amount || parseFloat(amount) < userSettings.minWithdrawal) {
      toast.error(`Minimum withdrawal is ₱${userSettings.minWithdrawal.toLocaleString()}`);
      return;
    }

    if (parseFloat(amount) > userSettings.maxWithdrawal) {
      toast.error(`Maximum withdrawal is ₱${userSettings.maxWithdrawal.toLocaleString()}`);
      return;
    }

    if (parseFloat(amount) > user.balance) {
      toast.error('Insufficient balance');
      return;
    }

    if (!accountDetails.trim()) {
      toast.error(`Please enter your ${paymentMethod === 'gcash' ? 'GCash number' : 'bank account details'}`);
      return;
    }

    setShowConfirm(true);
  };

  const confirmWithdrawal = () => {
    setIsSubmitting(true);

    try {
      const result = db.createWithdrawal({
        userId: user.id,
        userName: user.username,
        amount: parseFloat(amount),
        fee,
        netAmount,
        method: paymentMethod,
        accountDetails
      });

      if (result) {
        toast.success('Withdrawal request submitted successfully! Admin will process shortly.');
        refreshUser();
        setAmount('');
        setAccountDetails('');
        setShowConfirm(false);
      } else {
        toast.error('Failed to submit withdrawal. Please try again.');
      }
    } catch (error) {
      toast.error('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-white/20 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Withdraw Funds</h1>
            <p className="text-xs text-purple-100">Withdraw your earnings</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Balance Card */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Available Balance</p>
          <p className="text-2xl font-bold text-purple-600">₱{user.balance.toLocaleString()}</p>
        </div>

        {/* Fee Info */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-start gap-2">
          <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-800">
              Withdrawal fee: ₱{fee.toLocaleString()} per transaction
            </p>
            <p className="text-xs text-yellow-600">
              Min: ₱{userSettings.minWithdrawal.toLocaleString()} | Max: ₱{userSettings.maxWithdrawal.toLocaleString()}
            </p>
          </div>
        </div>

        {!showConfirm ? (
          <>
            {/* Payment Method Selection */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-3">Select Withdrawal Method</h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setPaymentMethod('gcash')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'gcash' 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                      <Wallet className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="font-semibold text-sm">GCash</span>
                  </div>
                </button>
                <button
                  onClick={() => setPaymentMethod('bank')}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    paymentMethod === 'bank' 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                      <Building className="w-6 h-6 text-green-600" />
                    </div>
                    <span className="font-semibold text-sm">Bank Transfer</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Withdrawal Form */}
            <div className="bg-white rounded-xl p-4 shadow-sm">
              <h3 className="font-bold mb-3">Withdrawal Details</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">Amount (₱)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₱</span>
                    <input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder={`Min: ${userSettings.minWithdrawal} - Max: ${userSettings.maxWithdrawal}`}
                      className="w-full border border-gray-300 rounded-lg py-3 pl-8 pr-4 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    {paymentMethod === 'gcash' ? 'GCash Number' : 'Bank Account Details'}
                  </label>
                  <textarea
                    value={accountDetails}
                    onChange={(e) => setAccountDetails(e.target.value)}
                    placeholder={
                      paymentMethod === 'gcash' 
                        ? 'Enter your GCash number (e.g., 0917-123-4567)' 
                        : 'Bank Name, Account Name, Account Number'
                    }
                    className="w-full border border-gray-300 rounded-lg py-3 px-4 focus:outline-none focus:border-purple-500 resize-none"
                    rows={3}
                  />
                </div>

                {/* Summary */}
                {amount && (
                  <div className="bg-gray-50 rounded-lg p-3 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Amount:</span>
                      <span className="font-semibold">₱{parseFloat(amount).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Fee:</span>
                      <span className="font-semibold text-red-600">-₱{fee.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-2 flex justify-between">
                      <span className="font-semibold">You Receive:</span>
                      <span className="font-bold text-green-600">₱{netAmount.toLocaleString()}</span>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!amount || !accountDetails || parseFloat(amount) > user.balance}
                  className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {parseFloat(amount) > user.balance ? 'Insufficient Balance' : 'Request Withdrawal'}
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Confirmation Dialog */
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertCircle className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-bold text-lg">Confirm Withdrawal</h3>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Method:</span>
                <span className="font-semibold capitalize">{paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold">₱{parseFloat(amount).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fee:</span>
                <span className="font-semibold text-red-600">₱{fee.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">You Receive:</span>
                <span className="font-bold text-green-600">₱{netAmount.toLocaleString()}</span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <p className="text-sm text-gray-600">Account Details:</p>
                <p className="font-medium text-sm">{accountDetails}</p>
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
                onClick={confirmWithdrawal}
                disabled={isSubmitting}
                className="flex-1 bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
