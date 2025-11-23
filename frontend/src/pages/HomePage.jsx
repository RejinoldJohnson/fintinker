import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getMe } from '../api/auth.js';
import { ArrowRight, Target, Calendar, CreditCard, Sliders } from 'lucide-react';

export default function HomePage({ onNavigate }) {
  const { user, token, logout } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Always fetch the latest user and profile data when the component loads
    if (token) {
      getMe(token)
        .then(data => {
          setUserData(data);
          setLoading(false);
        })
        .catch(() => {
          // If the token is invalid for any reason, log the user out
          logout();
        });
    }
  }, [token, logout]); // Rerun only when the token changes

  if (loading) {
    return <div className="loading-overlay"><div className="loading-spinner"></div></div>;
  }

  // Ensure we don't proceed if the data isn't fully loaded
  if (!userData || !userData.profile) {
    return <div className="loading-overlay"><div className="loading-spinner"></div></div>;
  }

  // Calculate monthly income from annual income stored in the profile
  const monthlyIncome = (userData?.profile?.annual_income || 0) / 12;

  // Auto-calculate 50/30/20 budget split
  const budgetSplit = {
    essentials: Math.round(monthlyIncome * 0.5),
    lifestyle: Math.round(monthlyIncome * 0.3),
    savings: Math.round(monthlyIncome * 0.2)
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-green-100">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="text-2xl font-bold text-green-600">FinTinker</div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-semibold">
              {userData?.profile?.full_name?.charAt(0).toUpperCase()}
            </div>
            <button onClick={logout} className="btn-logout">Logout</button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Welcome, {userData?.profile?.full_name}
          </h1>
          <p className="text-gray-600 text-lg">
            Ready to tinker with your finances?
          </p>
        </div>

        {/* Quick Summary Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Sliders className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Your Financial Snapshot</h2>
              <p className="text-gray-600 text-sm">Based on your monthly income</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Income */}
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-2">Monthly Income</div>
              <div className="text-2xl font-bold text-gray-900">
                {formatCurrency(monthlyIncome)}
              </div>
            </div>

            {/* Essentials */}
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-2">Essentials (50%)</div>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(budgetSplit.essentials)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Rent, bills, food</div>
            </div>

            {/* Lifestyle */}
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-2">Lifestyle (30%)</div>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(budgetSplit.lifestyle)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Fun, dining, hobbies</div>
            </div>

            {/* Savings */}
            <div className="text-center">
              <div className="text-sm text-gray-600 mb-2">Savings (20%)</div>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(budgetSplit.savings)}
              </div>
              <div className="text-xs text-gray-500 mt-1">Future goals</div>
            </div>
          </div>

          {/* CTA Button */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <button 
              onClick={() => onNavigate('tinker')}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-4 px-6 rounded-xl transition-colors flex items-center justify-center gap-3 group"
            >
              <span className="text-lg">Start Tinkering</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Budget Card */}
          <button 
            onClick={() => onNavigate('tinker', { initialMode: 'budget' })}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md hover:border-green-200 transition-all group"
          >
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-green-600 transition-colors">
              <Calendar className="w-6 h-6 text-green-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Create Monthly Budget
            </h3>
            <p className="text-gray-600 text-sm">
              Plan your spending for the month ahead
            </p>
          </button>

          {/* Subscriptions Card */}
          <button 
            onClick={() => onNavigate('tinker', { initialMode: 'subscriptions' })}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md hover:border-green-200 transition-all group"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
              <CreditCard className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Manage Subscriptions
            </h3>
            <p className="text-gray-600 text-sm">
              Track all your recurring payments
            </p>
          </button>

          {/* Goals Card */}
          <button 
            onClick={() => onNavigate('tinker', { initialMode: 'goals' })}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 text-left hover:shadow-md hover:border-green-200 transition-all group"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-purple-600 transition-colors">
              <Target className="w-6 h-6 text-purple-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Plan a Goal
            </h3>
            <p className="text-gray-600 text-sm">
              Set and track your financial goals
            </p>
          </button>
        </div>

        {/* Empty State Message */}
        <div className="mt-12 text-center">
          <p className="text-gray-500 text-sm">
            Your journey starts here. Pick a feature above or start tinkering with your budget.
          </p>
        </div>
      </main>
    </div>
  );
}
