import { 
  Home, 
  TrendingUp, 
  Wallet, 
  Users, 
  History, 
  X,
  Gift,
  User,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface HamburgerMenuProps {
  onNavigate: (page: string) => void;
  onClose: () => void;
  onLogout: () => void;
}

export default function HamburgerMenu({ onNavigate, onClose, onLogout }: HamburgerMenuProps) {
  const { user } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'investments', label: 'Investment Plans', icon: TrendingUp },
    { id: 'deposit', label: 'Deposit Funds', icon: Wallet },
    { id: 'withdrawal', label: 'Withdraw Funds', icon: Gift },
    { id: 'referrals', label: 'Refer & Earn', icon: Users },
    { id: 'transactions', label: 'Transaction History', icon: History },
  ];

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
      />
      
      {/* Menu Panel */}
      <div className="fixed top-0 right-0 h-full w-72 bg-white z-50 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 flex-shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Menu</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          {user && (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="font-semibold">{user.fullName}</p>
                <p className="text-xs text-blue-200">@{user.username}</p>
                <p className="text-sm font-bold">₱{user.balance.toLocaleString()}</p>
              </div>
            </div>
          )}
        </div>

        {/* Menu Items - Scrollable */}
        <div className="flex-1 overflow-y-auto py-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 transition-colors text-left"
            >
              <item.icon className="w-5 h-5 text-gray-600" />
              <span className="text-gray-800">{item.label}</span>
            </button>
          ))}
          
          {/* Logout Button - Right after Transaction History */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-colors text-left border-t border-gray-100 mt-2"
          >
            <LogOut className="w-5 h-5 text-red-600" />
            <span className="text-red-600 font-medium">Logout</span>
          </button>
        </div>

      </div>
    </>
  );
}
