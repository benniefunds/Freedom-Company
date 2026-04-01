import { useState } from 'react';
import { getTestimonials, getSettings } from '@/services/database';
import { TrendingUp, Shield, Clock, Users, Award, CheckCircle, Lock } from 'lucide-react';

interface LandingPageProps {
  onNavigate: (page: string) => void;
}

export default function LandingPage({ onNavigate }: LandingPageProps) {
  const [showHiddenAccess, setShowHiddenAccess] = useState(false);
  const testimonials = getTestimonials();
  const settings = getSettings();

  const features = [
    {
      icon: <TrendingUp className="w-8 h-8 text-blue-600" />,
      title: 'High Returns',
      description: 'Earn up to 25% profit in just 8 hours on your investments'
    },
    {
      icon: <Shield className="w-8 h-8 text-green-600" />,
      title: '100% Secure',
      description: 'Your funds are protected with our secure platform'
    },
    {
      icon: <Clock className="w-8 h-8 text-purple-600" />,
      title: 'Fast Payouts',
      description: 'Automatic profit credit after countdown completes'
    },
    {
      icon: <Users className="w-8 h-8 text-orange-600" />,
      title: 'Referral Bonus',
      description: `Earn ₱${settings.referralBonus.toLocaleString()} for every friend you refer`
    }
  ];

  const plans = [
    { name: 'Starter', amount: '₱5,000 - ₱10,000', profit: '15%', color: 'bg-blue-500' },
    { name: 'Growth', amount: '₱11,000 - ₱25,000', profit: '20%', color: 'bg-green-500' },
    { name: 'Premium', amount: '₱26,000 - ₱50,000', profit: '25%', color: 'bg-purple-500' }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-blue-900 text-white px-6 py-12">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <Award className="w-12 h-12 text-yellow-400 mr-2" />
            <span className="bg-yellow-400 text-blue-900 px-3 py-1 rounded-full text-sm font-bold">
              100% PAYING
            </span>
          </div>
          <h1 className="text-3xl font-bold mb-4">
            Freedom Company
          </h1>
          <p className="text-xl text-blue-100 mb-2">
            Philippines' Most Trusted Investment Platform
          </p>
          <p className="text-sm text-blue-200 mb-8">
            Invest ₱5,000 - ₱50,000 and earn profits in just 8 hours!
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => onNavigate('register')}
              className="bg-yellow-400 text-blue-900 px-6 py-3 rounded-xl font-bold hover:bg-yellow-300 transition-colors"
            >
              Get Started
            </button>
            <button
              onClick={() => onNavigate('login')}
              className="bg-white/20 text-white px-6 py-3 rounded-xl font-bold hover:bg-white/30 transition-colors"
            >
              Login
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-6 py-8 bg-gray-50">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-2xl font-bold text-blue-600">10K+</p>
            <p className="text-xs text-gray-600">Active Users</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-2xl font-bold text-green-600">₱50M+</p>
            <p className="text-xs text-gray-600">Total Paid</p>
          </div>
          <div className="bg-white p-4 rounded-xl shadow-sm">
            <p className="text-2xl font-bold text-purple-600">100%</p>
            <p className="text-xs text-gray-600">Paying</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-6 py-8">
        <h2 className="text-xl font-bold text-center mb-6">Why Choose Freedom Company?</h2>
        <div className="grid grid-cols-2 gap-4">
          {features.map((feature, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-xl text-center">
              <div className="flex justify-center mb-2">{feature.icon}</div>
              <h3 className="font-semibold text-sm mb-1">{feature.title}</h3>
              <p className="text-xs text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Investment Plans */}
      <section className="px-6 py-8 bg-gray-50">
        <h2 className="text-xl font-bold text-center mb-6">Investment Plans</h2>
        <div className="space-y-4">
          {plans.map((plan, index) => (
            <div key={index} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between">
              <div className="flex items-center">
                <div className={`w-12 h-12 ${plan.color} rounded-xl flex items-center justify-center text-white font-bold mr-4`}>
                  {plan.name[0]}
                </div>
                <div>
                  <h3 className="font-bold">{plan.name} Plan</h3>
                  <p className="text-sm text-gray-600">{plan.amount}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-green-600">{plan.profit}</p>
                <p className="text-xs text-gray-500">in 8 hours</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="px-6 py-8">
        <h2 className="text-xl font-bold text-center mb-6">How It Works</h2>
        <div className="space-y-4">
          {[
            { step: '1', title: 'Register', desc: 'Create your free account in seconds' },
            { step: '2', title: 'Deposit', desc: 'Add funds via GCash or Bank Transfer' },
            { step: '3', title: 'Invest', desc: 'Choose a plan and invest your money' },
            { step: '4', title: 'Earn', desc: 'Receive profits automatically after 8 hours' }
          ].map((item, index) => (
            <div key={index} className="flex items-center bg-gray-50 p-4 rounded-xl">
              <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold mr-4">
                {item.step}
              </div>
              <div>
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 py-8 bg-gray-50">
        <h2 className="text-xl font-bold text-center mb-6">What Our Users Say</h2>
        <div className="space-y-4">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="bg-white p-4 rounded-xl shadow-sm">
              <div className="flex items-center mb-3">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full mr-3"
                />
                <div>
                  <h4 className="font-semibold text-sm">{testimonial.name}</h4>
                  <p className="text-xs text-gray-500">{testimonial.location}</p>
                </div>
              </div>
              <div className="flex mb-2">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-gray-700">{testimonial.content}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Trust Badges */}
      <section className="px-6 py-8">
        <h2 className="text-xl font-bold text-center mb-6">Trusted & Verified</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            'SEC Registered',
            'Licensed by BSP',
            'SSL Secured',
            '24/7 Support'
          ].map((badge, index) => (
            <div key={index} className="flex items-center justify-center bg-green-50 p-3 rounded-xl">
              <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">{badge}</span>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-6 py-12 bg-gradient-to-r from-blue-600 to-blue-800 text-white text-center">
        <h2 className="text-2xl font-bold mb-4">Ready to Start Earning?</h2>
        <p className="text-blue-100 mb-6">Join thousands of Filipinos earning daily profits</p>
        <button
          onClick={() => onNavigate('register')}
          className="bg-yellow-400 text-blue-900 px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-300 transition-colors"
        >
          Create Free Account
        </button>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 bg-gray-900 text-gray-400 text-center relative">
        <p className="text-sm mb-2">© 2024 Freedom Company. All rights reserved.</p>
        <p className="text-xs mb-4">Philippines' Trusted Investment Platform</p>
        
        {/* Hidden Admin Access - Long press on lock icon */}
        <div className="flex justify-center gap-4 text-xs">
          <button onClick={() => onNavigate('login')} className="hover:text-white">Login</button>
          <button onClick={() => onNavigate('register')} className="hover:text-white">Register</button>
        </div>
        
        {/* Hidden Admin Access Button - Small and discreet */}
        <button 
          onClick={() => setShowHiddenAccess(!showHiddenAccess)}
          className="absolute bottom-2 right-2 p-2 text-gray-700 hover:text-gray-500 transition-colors"
          title="Admin Access"
        >
          <Lock className="w-4 h-4" />
        </button>

        {/* Hidden Access Panel */}
        {showHiddenAccess && (
          <div className="absolute bottom-12 right-2 bg-gray-800 rounded-xl p-3 shadow-xl border border-gray-700">
            <p className="text-xs text-gray-400 mb-2">Admin Access</p>
            <button
              onClick={() => onNavigate('mainadmin-login')}
              className="block w-full text-left text-sm text-purple-400 hover:text-purple-300 py-1"
            >
              User Admin Panel
            </button>
            <button
              onClick={() => onNavigate('superadmin-login')}
              className="block w-full text-left text-sm text-red-400 hover:text-red-300 py-1"
            >
              Super Admin Panel
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}
