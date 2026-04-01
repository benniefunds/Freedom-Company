import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/hooks/useAuth';
import { initializeDatabase, getUnreadMessageCount } from '@/services/database';
import { Toaster } from 'sonner';

// Pages
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';
import DashboardPage from '@/pages/DashboardPage';
import InvestmentPlansPage from '@/pages/InvestmentPlansPage';
import DepositPage from '@/pages/DepositPage';
import WithdrawalPage from '@/pages/WithdrawalPage';
import ReferralPage from '@/pages/ReferralPage';
import TransactionHistoryPage from '@/pages/TransactionHistoryPage';
import MainUserAdminLogin from '@/pages/MainUserAdminLogin';
import UserAdminPanel from '@/pages/UserAdminPanel';
import SuperAdminLogin from '@/pages/SuperAdminLogin';
import SuperAdminPanel from '@/pages/SuperAdminPanel';

// Components
import BottomNav from '@/components/BottomNav';
import FloatingChat from '@/components/FloatingChat';
import HamburgerMenu from '@/components/HamburgerMenu';

function AppContent() {
  const { user, isLoading, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState('landing');
  const [showChat, setShowChat] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);

  useEffect(() => {
    initializeDatabase();
  }, []);

  useEffect(() => {
    if (user) {
      const interval = setInterval(() => {
        const count = getUnreadMessageCount(user.id, false);
        setUnreadCount(count);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const navigateTo = (page: string) => {
    setCurrentPage(page);
    setShowHamburgerMenu(false);
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    logout();
    setShowHamburgerMenu(false);
    navigateTo('landing');
  };

  const renderPage = () => {
    if (isLoading) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    // Hidden Admin Routes - Separate from user site
    if (currentPage === 'mainadmin-login') {
      return <MainUserAdminLogin onNavigate={navigateTo} />;
    }
    if (currentPage === 'mainadmin') {
      return <UserAdminPanel onNavigate={navigateTo} />;
    }

    // Super Admin Routes
    if (currentPage === 'superadmin-login') {
      return <SuperAdminLogin onNavigate={navigateTo} />;
    }
    if (currentPage === 'superadmin') {
      return <SuperAdminPanel onNavigate={navigateTo} />;
    }

    // Public Routes
    if (!user) {
      switch (currentPage) {
        case 'login':
          return <LoginPage onNavigate={navigateTo} />;
        case 'register':
          return <RegisterPage onNavigate={navigateTo} />;
        default:
          return <LandingPage onNavigate={navigateTo} />;
      }
    }

    // Protected User Routes
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={navigateTo} />;
      case 'investments':
        return <InvestmentPlansPage onNavigate={navigateTo} />;
      case 'deposit':
        return <DepositPage onNavigate={navigateTo} />;
      case 'withdrawal':
        return <WithdrawalPage onNavigate={navigateTo} />;
      case 'referrals':
        return <ReferralPage onNavigate={navigateTo} />;
      case 'transactions':
        return <TransactionHistoryPage onNavigate={navigateTo} />;
      default:
        return <DashboardPage onNavigate={navigateTo} />;
    }
  };

  const showBottomNav = user && !['mainadmin-login', 'mainadmin', 'superadmin-login', 'superadmin'].includes(currentPage);
  const showFloatingChat = user && !['mainadmin-login', 'mainadmin', 'superadmin-login', 'superadmin'].includes(currentPage);
  const showUserHeader = user && !['mainadmin-login', 'mainadmin', 'superadmin-login', 'superadmin'].includes(currentPage);

  return (
    <div className="min-h-screen bg-gray-50 max-w-md mx-auto relative">
      <Toaster position="top-center" richColors />
      
      {/* User Header with Hamburger Menu */}
      {showUserHeader && (
        <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-4 sticky top-0 z-40">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-bold">Freedom Company</h1>
              <p className="text-xs text-blue-100">Welcome, {user.username}</p>
            </div>
            <button 
              onClick={() => setShowHamburgerMenu(true)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
          <div className="mt-3 bg-white/10 rounded-lg p-3">
            <p className="text-xs text-blue-100">Balance</p>
            <p className="text-2xl font-bold">₱{user.balance.toLocaleString()}</p>
          </div>
        </header>
      )}

      {/* Hamburger Menu Overlay */}
      {showHamburgerMenu && (
        <HamburgerMenu 
          onNavigate={navigateTo} 
          onClose={() => setShowHamburgerMenu(false)}
          onLogout={handleLogout}
        />
      )}

      {/* Main Content */}
      <main className={showBottomNav ? 'pb-20' : ''}>
        {renderPage()}
      </main>

      {/* Bottom Navigation */}
      {showBottomNav && (
        <BottomNav 
          currentPage={currentPage} 
          onNavigate={navigateTo} 
        />
      )}

      {/* Floating Chat */}
      {showFloatingChat && (
        <>
          <button
            onClick={() => setShowChat(!showChat)}
            className="fixed bottom-24 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition-colors z-30"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {showChat && (
            <FloatingChat 
              userId={user.id} 
              onClose={() => setShowChat(false)} 
            />
          )}
        </>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
