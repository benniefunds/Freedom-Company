import { useState, useEffect } from 'react';
import * as db from '@/services/database';
import { useAuth } from '@/hooks/useAuth';
import { ArrowLeft, Users, Copy, Gift, Share2, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface ReferralPageProps {
  onNavigate: (page: string) => void;
}

export default function ReferralPage({ onNavigate }: ReferralPageProps) {
  const { user } = useAuth();
  const [referrals, setReferrals] = useState<ReturnType<typeof db.getUserReferrals>>([]);

  useEffect(() => {
    if (user) {
      setReferrals(db.getUserReferrals(user.id));
    }
  }, [user]);

  const settings = db.getSettings();

  if (!user) return null;
  
  const userSettings = db.getUserSettings(user.id);

  // Referral link that goes directly to register page with ref code
  const referralLink = `${window.location.origin}/?page=register&ref=${user.referralCode}`;

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const shareReferral = async () => {
    const shareData = {
      title: 'Freedom Company - Investment Platform',
      text: `Join Freedom Company and earn daily profits! Use my referral code: ${user.referralCode} and get started with as little as ₱5,000.`,
      url: referralLink
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        copyToClipboard(referralLink, 'Referral link');
      }
    } else {
      copyToClipboard(referralLink, 'Referral link');
    }
  };

  const openWhatsAppGroup = () => {
    const groupLink = userSettings.whatsappGroupLink || settings.whatsappGroupLink;
    window.open(groupLink, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500 to-orange-700 text-white p-4">
        <div className="flex items-center gap-3">
          <button onClick={() => onNavigate('dashboard')} className="p-2 hover:bg-white/20 rounded-lg">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">Refer & Earn</h1>
            <p className="text-xs text-orange-100">Invite friends and earn rewards</p>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-orange-500" />
              <span className="text-sm text-gray-500">Total Referrals</span>
            </div>
            <p className="text-2xl font-bold">{user.referralCount}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-5 h-5 text-green-500" />
              <span className="text-sm text-gray-500">Total Earnings</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              ₱{user.referralEarnings.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Referral Code */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <p className="text-sm text-orange-100 mb-2">Your Referral Code</p>
          <div className="flex items-center justify-between bg-white/20 rounded-lg p-3">
            <span className="text-xl font-bold tracking-wider">{user.referralCode}</span>
            <button
              onClick={() => copyToClipboard(user.referralCode, 'Referral code')}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Referral Link */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-600 mb-2">Your Referral Link</p>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={referralLink}
              readOnly
              className="flex-1 bg-gray-100 rounded-lg py-2 px-3 text-sm text-gray-600 overflow-hidden text-ellipsis"
            />
            <button
              onClick={() => copyToClipboard(referralLink, 'Referral link')}
              className="bg-orange-500 text-white p-2 rounded-lg hover:bg-orange-600 transition-colors"
            >
              <Copy className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Share Button */}
        <button
          onClick={shareReferral}
          className="w-full bg-green-500 text-white py-3 rounded-xl font-bold hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
        >
          <Share2 className="w-5 h-5" />
          Share with Friends
        </button>

        {/* WhatsApp Group */}
        <button
          onClick={openWhatsAppGroup}
          className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
        >
          <MessageCircle className="w-5 h-5" />
          Join WhatsApp Group
        </button>

        {/* How It Works */}
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-bold mb-3">How It Works</h3>
          <div className="space-y-3">
            {[
              { step: '1', text: 'Share your referral code with friends' },
              { step: '2', text: 'They sign up using your code' },
              { step: '3', text: `You earn ₱${settings.referralBonus.toLocaleString()} per referral!` }
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-bold text-sm">
                  {item.step}
                </div>
                <p className="text-sm text-gray-700">{item.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Referral History */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <h3 className="font-bold">Referral History</h3>
          </div>
          <div className="divide-y divide-gray-100">
            {referrals.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>No referrals yet</p>
                <p className="text-sm">Start sharing your code to earn!</p>
              </div>
            ) : (
              referrals.map((ref) => (
                <div key={ref.id} className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">@{ref.referredUsername}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(ref.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">+₱{ref.amount.toLocaleString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
