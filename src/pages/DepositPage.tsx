import { useState, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import * as db from '@/services/database';
import { toast } from 'sonner';
import { ArrowLeft, Upload, Copy, MessageCircle, Wallet, Building } from 'lucide-react';

interface DepositPageProps {
  onNavigate: (page: string) => void;
}

export default function DepositPage({ onNavigate }: DepositPageProps) {
  const { user } = useAuth();
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'gcash' | 'bank'>('gcash');
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!user) return null;

  // Use user-specific settings for bank details, fallback to global for min/max deposit
  const globalSettings = db.getSettings();
  const userSettings = db.getUserSettings(user.id);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) < globalSettings.minDeposit) {
      toast.error(`Minimum deposit is ₱${globalSettings.minDeposit.toLocaleString()}`);
      return;
    }

    if (parseFloat(amount) > globalSettings.maxDeposit) {
      toast.error(`Maximum deposit is ₱${globalSettings.maxDeposit.toLocaleString()}`);
      return;
    }

    if (!proofImage) {
      toast.error('Please upload payment proof');
      return;
    }

    setIsSubmitting(true);

    try {
      db.createDeposit({
        userId: user.id,
        userName: user.username,
        amount: parseFloat(amount),
        method: paymentMethod,
        proofImage
      });

      toast.success('Deposit request submitted successfully! Admin will review shortly.');
      setAmount('');
      setProofImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      toast.error('Failed to submit deposit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openWhatsApp = () => {
    const whatsappNumber = userSettings.whatsappNumber || globalSettings.whatsappNumber;
    window.open(`https://wa.me/${whatsappNumber}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-800 text-white p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-white/20 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Deposit Funds</h1>
            <p className="text-xs text-green-100">Add money to your account</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Payment Method Selection */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-bold mb-3">Select Payment Method</h3>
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

        {/* Payment Details */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-bold mb-3">
            {paymentMethod === 'gcash' ? 'GCash Details' : 'Bank Details'}
          </h3>
          
          {paymentMethod === 'gcash' ? (
            <div className="space-y-3">
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-1">GCash Name</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{userSettings.gcashName || globalSettings.gcashName}</p>
                  <button 
                    onClick={() => copyToClipboard(userSettings.gcashName || globalSettings.gcashName, 'GCash Name')}
                    className="text-blue-600 p-1 hover:bg-blue-100 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-1">GCash Number</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{userSettings.gcashNumber || globalSettings.gcashNumber}</p>
                  <button 
                    onClick={() => copyToClipboard(userSettings.gcashNumber || globalSettings.gcashNumber, 'GCash Number')}
                    className="text-blue-600 p-1 hover:bg-blue-100 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-1">Bank Name</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{userSettings.bankName || globalSettings.bankName}</p>
                  <button 
                    onClick={() => copyToClipboard(userSettings.bankName || globalSettings.bankName, 'Bank Name')}
                    className="text-green-600 p-1 hover:bg-green-100 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-1">Account Name</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{userSettings.bankAccountName || globalSettings.bankAccountName}</p>
                  <button 
                    onClick={() => copyToClipboard(userSettings.bankAccountName || globalSettings.bankAccountName, 'Account Name')}
                    className="text-green-600 p-1 hover:bg-green-100 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <p className="text-sm text-gray-600 mb-1">Account Number</p>
                <div className="flex items-center justify-between">
                  <p className="font-semibold">{userSettings.bankAccountNumber || globalSettings.bankAccountNumber}</p>
                  <button 
                    onClick={() => copyToClipboard(userSettings.bankAccountNumber || globalSettings.bankAccountNumber, 'Account Number')}
                    className="text-green-600 p-1 hover:bg-green-100 rounded"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Deposit Form */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-bold mb-3">Deposit Amount</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Amount (₱)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₱</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={`Min: ${globalSettings.minDeposit} - Max: ${globalSettings.maxDeposit}`}
                  className="w-full border border-gray-300 rounded-lg py-3 pl-8 pr-4 focus:outline-none focus:border-green-500"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Minimum: ₱{globalSettings.minDeposit.toLocaleString()} | Maximum: ₱{globalSettings.maxDeposit.toLocaleString()}
              </p>
            </div>

            {/* Upload Proof */}
            <div>
              <label className="block text-sm text-gray-600 mb-2">Upload Payment Proof</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`w-full border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center transition-colors ${
                  proofImage ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                {proofImage ? (
                  <>
                    <img src={proofImage} alt="Proof" className="max-h-32 rounded-lg mb-2" />
                    <p className="text-sm text-green-600 font-medium">Click to change image</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Click to upload screenshot</p>
                    <p className="text-xs text-gray-400">JPG, PNG up to 5MB</p>
                  </>
                )}
              </button>
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !amount || !proofImage}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Deposit Request'}
            </button>
          </div>
        </div>

        {/* Chat Admin Button */}
        <button
          onClick={openWhatsApp}
          className="w-full bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-5 h-5" />
          Chat Admin on WhatsApp
        </button>
      </div>
    </div>
  );
}
