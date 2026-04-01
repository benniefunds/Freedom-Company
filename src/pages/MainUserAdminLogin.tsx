import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Lock, Eye, EyeOff, Shield, User } from 'lucide-react';
import * as db from '@/services/database';

interface MainUserAdminLoginProps {
  onNavigate: (page: string) => void;
}

const MAIN_ADMIN_PASSWORD = 'FreedomAdmin2024!';

export default function MainUserAdminLogin({ onNavigate }: MainUserAdminLoginProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = () => {
    if (!username.trim()) {
      toast.error('Please enter your username');
      return;
    }
    if (!password) {
      toast.error('Please enter admin password');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      // Find user by username
      const user = db.getUserByUsername(username);
      
      if (!user) {
        toast.error('User not found');
        setIsLoading(false);
        return;
      }

      if (password !== MAIN_ADMIN_PASSWORD) {
        toast.error('Invalid admin password');
        setIsLoading(false);
        return;
      }

      // Set admin session for this specific user
      db.setAdminSession({ userId: user.id, username: user.username });
      toast.success('Admin panel access granted');
      onNavigate('mainadmin');
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-900 flex flex-col">
      {/* Header */}
      <div className="p-4">
        <button onClick={() => onNavigate('landing')} className="text-white flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" />
          Back to Site
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-6 py-8">
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Shield className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">User Admin Panel</h1>
          <p className="text-purple-200">Manage Your Account</p>
          <p className="text-xs text-purple-300 mt-2">Access your personal admin dashboard</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
          <div className="space-y-4">
            <div>
              <label className="block text-purple-200 text-sm mb-2">Your Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full bg-white/10 border border-white/30 rounded-xl py-4 pl-12 pr-4 text-white placeholder-purple-300 focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-purple-200 text-sm mb-2">Admin Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  placeholder="Enter admin password"
                  className="w-full bg-white/10 border border-white/30 rounded-xl py-4 pl-12 pr-12 text-white placeholder-purple-300 focus:outline-none focus:border-purple-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-4 rounded-xl font-bold text-lg hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
            >
              {isLoading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Verifying...
                </span>
              ) : (
                'Access My Admin Panel'
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-purple-400">
            This is your personal admin panel.
            <br />
            Manage your deposits, withdrawals, settings, and chat.
          </p>
        </div>
      </div>
    </div>
  );
}
