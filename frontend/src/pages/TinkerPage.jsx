import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getSubscriptions, addSubscription, deleteSubscription, getGoals, upsertGoal } from '../api/auth';
import { ArrowLeft, TrendingUp, AlertCircle, CheckCircle, Plus, X } from 'lucide-react';

export default function TinkerPage({ onNavigate, initialMode = 'budget' }) {
  const { user, token, setLoading } = useAuth();
  const [mode, setMode] = useState(initialMode);
  
  // Budget Mode State
  const [income, setIncome] = useState(0);
  const [essentials, setEssentials] = useState(50);
  const [lifestyle, setLifestyle] = useState(30);
  const [savings, setSavings] = useState(20);
  
  // Subscription Mode State
  const [subscriptions, setSubscriptions] = useState([]);
  const [newSubName, setNewSubName] = useState('');
  const [newSubAmount, setNewSubAmount] = useState('');
  
  // Goal Mode State
  const [goal, setGoal] = useState(null);
  const [goalName, setGoalName] = useState('New Laptop');
  const [goalAmount, setGoalAmount] = useState(80000);
  const [monthlyContribution, setMonthlyContribution] = useState(5000);
  const [targetMonths, setTargetMonths] = useState(16);

  useEffect(() => {
    // Fetch initial data from backend
    if (token) {
      // In a real app, you'd fetch the user's saved income/budget split
      // For now, we'll use the income from the user object
      setIncome(Math.round(user?.profile?.annual_income / 12) || 0);

      getSubscriptions(token).then(setSubscriptions);
      getGoals(token).then(goalsData => {
        if (goalsData && goalsData.length > 0) {
          // For now, just load the first goal
          const firstGoal = goalsData[0];
          setGoal(firstGoal);
          setGoalName(firstGoal.name);
          setGoalAmount(firstGoal.target_amount);
          setMonthlyContribution(firstGoal.monthly_contribution);
          setTargetMonths(firstGoal.target_months);
        }
      });
    }
  }, [token, user]);

  // Auto-adjust percentages to total 100%
  useEffect(() => {
    const total = essentials + lifestyle + savings;
    if (total !== 100) {
      const diff = 100 - total;
      setSavings(prev => Math.max(0, Math.min(100, prev + diff)));
    }
  }, [essentials, lifestyle]);

  // Calculate budget values
  const budgetValues = {
    essentials: Math.round((income * essentials) / 100),
    lifestyle: Math.round((income * lifestyle) / 100),
    savings: Math.round((income * savings) / 100)
  };

  // Calculate subscription totals
  const subTotal = subscriptions.reduce((sum, sub) => sum + parseFloat(sub.amount), 0);
  const subYearly = subTotal * 12;
  const subPercent = income > 0 ? ((subTotal / income) * 100).toFixed(1) : 0;

  // Calculate goal timeline
  const monthsToGoal = monthlyContribution > 0 ? Math.ceil(goalAmount / monthlyContribution) : Infinity;
  const requiredMonthly = targetMonths > 0 ? Math.ceil(goalAmount / targetMonths) : Infinity;

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleAddSubscription = async () => {
    if (newSubName && newSubAmount) {
      const newSub = await addSubscription({ name: newSubName, amount: parseFloat(newSubAmount) }, token);
      setSubscriptions([...subscriptions, newSub]);
      setNewSubName('');
      setNewSubAmount('');
    }
  };

  const handleRemoveSubscription = async (id) => {
    await deleteSubscription(id, token);
    setSubscriptions(subscriptions.filter(sub => sub.id !== id));
  };

  const handleSaveGoal = async () => {
    setLoading(true);
    const goalData = {
      name: goalName,
      target_amount: goalAmount,
      monthly_contribution: monthlyContribution,
      target_months: targetMonths
    };
    // In a real app, you'd show a success/error message
    const updatedGoal = await upsertGoal(goalData, token);
    setGoal(updatedGoal);
    setLoading(false);
  };

  // Main render
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="bg-white border-b border-green-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('home')} className="text-gray-600 hover:text-green-600 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="text-2xl font-bold text-green-600">FinTinker</div>
          </div>
        </div>
      </header>

      {/* Mode Selector */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex gap-2">
            <button
              onClick={() => setMode('budget')}
              className={`px-6 py-4 font-semibold transition-colors border-b-2 ${
                mode === 'budget'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-green-600'
              }`}
            >
              Budget
            </button>
            <button
              onClick={() => setMode('subscriptions')}
              className={`px-6 py-4 font-semibold transition-colors border-b-2 ${
                mode === 'subscriptions'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-green-600'
              }`}
            >
              Subscriptions
            </button>
            <button
              onClick={() => setMode('goals')}
              className={`px-6 py-4 font-semibold transition-colors border-b-2 ${
                mode === 'goals'
                  ? 'border-green-600 text-green-600'
                  : 'border-transparent text-gray-600 hover:text-green-600'
              }`}
            >
              Goals
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* LEFT PANEL: Inputs & Sliders */}
          <div className="space-y-6">
            
            {/* BUDGET MODE */}
            {mode === 'budget' && (
              <>
                <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Monthly Income
                  </h2>
                  <input
                    type="number"
                    value={income}
                    onChange={(e) => setIncome(parseInt(e.target.value) || 0)}
                    className="w-full text-3xl font-bold text-green-600 bg-green-50 rounded-xl px-4 py-3 border-2 border-green-200 focus:outline-none focus:border-green-400"
                  />
                  <input
                    type="range"
                    min="0"
                    max="200000"
                    step="1000"
                    value={income}
                    onChange={(e) => setIncome(parseInt(e.target.value))}
                    className="w-full mt-4"
                  />
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-6">
                    Budget Split
                  </h2>
                  
                  {/* Essentials */}
                  <div className="mb-6">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-700 font-medium">Essentials</span>
                      <span className="text-green-600 font-bold">{essentials}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={essentials}
                      onChange={(e) => setEssentials(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Rent, bills, food • {formatCurrency(budgetValues.essentials)}
                    </p>
                  </div>

                  {/* Lifestyle */}
                  <div className="mb-6">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-700 font-medium">Lifestyle</span>
                      <span className="text-blue-600 font-bold">{lifestyle}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={lifestyle}
                      onChange={(e) => setLifestyle(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Fun, dining, hobbies • {formatCurrency(budgetValues.lifestyle)}
                    </p>
                  </div>

                  {/* Savings */}
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-700 font-medium">Savings</span>
                      <span className="text-purple-600 font-bold">{savings}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={savings}
                      onChange={(e) => setSavings(parseInt(e.target.value))}
                      className="w-full"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Future goals • {formatCurrency(budgetValues.savings)}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* SUBSCRIPTIONS MODE */}
            {mode === 'subscriptions' && (
              <>
                <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Your Subscriptions
                  </h2>
                  
                  <div className="space-y-3 mb-4">
                    {subscriptions.map(sub => (
                      <div key={sub.id} className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                        <div>
                          <div className="font-semibold text-gray-900">{sub.name}</div>
                          <div className="text-sm text-gray-600">{formatCurrency(sub.amount)}/month</div>
                        </div>
                        <button
                          onClick={() => handleRemoveSubscription(sub.id)}
                          className="text-red-500 hover:text-red-700 transition-colors"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-gray-200 pt-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Add Subscription</h3>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        placeholder="Name"
                        value={newSubName}
                        onChange={(e) => setNewSubName(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-400"
                      />
                      <input
                        type="number"
                        placeholder="Amount"
                        value={newSubAmount}
                        onChange={(e) => setNewSubAmount(e.target.value)}
                        className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-400"
                      />
                    </div>
                    <button
                      onClick={handleAddSubscription}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* GOALS MODE */}
            {mode === 'goals' && (
              <>
                <div className="bg-white rounded-2xl shadow-sm border border-green-100 p-6">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">
                    Goal Details
                  </h2>
                  
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Goal Name
                    </label>
                    <input
                      type="text"
                      value={goalName}
                      onChange={(e) => setGoalName(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-400"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Amount
                    </label>
                    <input
                      type="number"
                      value={goalAmount}
                      onChange={(e) => setGoalAmount(parseInt(e.target.value) || 0)}
                      className="w-full text-2xl font-bold text-green-600 bg-green-50 rounded-xl px-4 py-3 border-2 border-green-200 focus:outline-none focus:border-green-400"
                    />
                    <input
                      type="range"
                      min="0"
                      max="500000"
                      step="5000"
                      value={goalAmount}
                      onChange={(e) => setGoalAmount(parseInt(e.target.value))}
                      className="w-full mt-2"
                    />
                  </div>

                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Monthly Contribution
                    </label>
                    <input
                      type="number"
                      value={monthlyContribution}
                      onChange={(e) => setMonthlyContribution(parseInt(e.target.value) || 0)}
                      className="w-full text-xl font-bold text-blue-600 bg-blue-50 rounded-xl px-4 py-2 border-2 border-blue-200 focus:outline-none focus:border-blue-400"
                    />
                    <input
                      type="range"
                      min="0"
                      max="50000"
                      step="500"
                      value={monthlyContribution}
                      onChange={(e) => setMonthlyContribution(parseInt(e.target.value))}
                      className="w-full mt-2"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Target Timeline (months)
                    </label>
                    <input
                      type="number"
                      value={targetMonths}
                      onChange={(e) => setTargetMonths(parseInt(e.target.value) || 1)}
                      className="w-full text-xl font-bold text-purple-600 bg-purple-50 rounded-xl px-4 py-2 border-2 border-purple-200 focus:outline-none focus:border-purple-400"
                    />
                    <input
                      type="range"
                      min="1"
                      max="60"
                      value={targetMonths}
                      onChange={(e) => setTargetMonths(parseInt(e.target.value))}
                      className="w-full mt-2"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* RIGHT PANEL: Results */}
          <div className="space-y-6">
            
            {/* BUDGET RESULTS */}
            {mode === 'budget' && (
              <>
                <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl shadow-lg p-8 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="w-8 h-8" />
                    <h3 className="text-2xl font-bold">Your Monthly Plan</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-green-100 text-sm mb-1">Monthly Savings</div>
                      <div className="text-4xl font-bold">{formatCurrency(budgetValues.savings)}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-green-500">
                      <div>
                        <div className="text-green-100 text-sm">Essentials</div>
                        <div className="text-xl font-bold">{formatCurrency(budgetValues.essentials)}</div>
                      </div>
                      <div>
                        <div className="text-green-100 text-sm">Lifestyle</div>
                        <div className="text-xl font-bold">{formatCurrency(budgetValues.lifestyle)}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Smart Suggestions */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Smart Insights</h3>
                  <div className="space-y-3">
                    {savings < 10 && (
                      <div className="flex gap-3 p-3 bg-red-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-red-900">Low savings rate</div>
                          <div className="text-sm text-red-700">Try to save at least 20% for financial security</div>
                        </div>
                      </div>
                    )}
                    {lifestyle > 40 && (
                      <div className="flex gap-3 p-3 bg-yellow-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-yellow-900">High lifestyle spending</div>
                          <div className="text-sm text-yellow-700">Consider reducing to 30% and increasing savings</div>
                        </div>
                      </div>
                    )}
                    {savings >= 20 && lifestyle <= 35 && (
                      <div className="flex gap-3 p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-green-900">Great balance!</div>
                          <div className="text-sm text-green-700">Your budget follows the 50/30/20 rule perfectly</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}

            {/* SUBSCRIPTION RESULTS */}
            {mode === 'subscriptions' && (
              <>
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg p-8 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="w-8 h-8" />
                    <h3 className="text-2xl font-bold">Subscription Impact</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-blue-100 text-sm mb-1">Monthly Total</div>
                      <div className="text-4xl font-bold">{formatCurrency(subTotal)}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-blue-500">
                      <div>
                        <div className="text-blue-100 text-sm">Yearly Cost</div>
                        <div className="text-xl font-bold">{formatCurrency(subYearly)}</div>
                      </div>
                      <div>
                        <div className="text-blue-100 text-sm">% of Income</div>
                        <div className="text-xl font-bold">{subPercent}%</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendations</h3>
                  <div className="space-y-3">
                    {parseFloat(subPercent) > 5 && (
                      <div className="flex gap-3 p-3 bg-red-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-red-900">High subscription cost</div>
                          <div className="text-sm text-red-700">Subscriptions should be under 3-5% of income</div>
                        </div>
                      </div>
                    )}
                    {parseFloat(subPercent) <= 3 && (
                      <div className="flex gap-3 p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-green-900">Healthy range!</div>
                          <div className="text-sm text-green-700">Your subscriptions are well within budget</div>
                        </div>
                      </div>
                    )}
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="font-semibold text-blue-900 mb-1">Quick Tip</div>
                      <div className="text-sm text-blue-700">
                        Review subscriptions quarterly and cancel unused ones to save {formatCurrency(subYearly * 0.3)} yearly
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* GOAL RESULTS */}
            {mode === 'goals' && (
              <>
                <div className="bg-gradient-to-br from-purple-600 to-purple-700 rounded-2xl shadow-lg p-8 text-white">
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="w-8 h-8" />
                    <h3 className="text-2xl font-bold">Goal Timeline</h3>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <div className="text-purple-100 text-sm mb-1">You'll reach your goal in</div>
                      <div className="text-4xl font-bold">{monthsToGoal} months</div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-purple-500">
                      <div>
                        <div className="text-purple-100 text-sm">Target</div>
                        <div className="text-xl font-bold">{formatCurrency(goalAmount)}</div>
                      </div>
                      <div>
                        <div className="text-purple-100 text-sm">Per Month</div>
                        <div className="text-xl font-bold">{formatCurrency(monthlyContribution)}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Insights</h3>
                  <div className="space-y-3">
                    {monthsToGoal > targetMonths && (
                      <div className="flex gap-3 p-3 bg-yellow-50 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-yellow-900">Behind schedule</div>
                          <div className="text-sm text-yellow-700">
                            To reach your goal in {targetMonths} months, save {formatCurrency(requiredMonthly)}/month
                          </div>
                        </div>
                      </div>
                    )}
                    {monthsToGoal <= targetMonths && (
                      <div className="flex gap-3 p-3 bg-green-50 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="font-semibold text-green-900">On track!</div>
                          <div className="text-sm text-green-700">You'll reach your goal ahead of schedule</div>
                        </div>
                      </div>
                    )}
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="font-semibold text-purple-900 mb-1">Progress</div>
                      <div className="w-full bg-purple-200 rounded-full h-3 mb-2">
                        <div 
                          className="bg-purple-600 h-3 rounded-full transition-all"
                          style={{ width: `${Math.min(100, (targetMonths / monthsToGoal) * 100)}%` }}
                        />
                      </div>
                      <div className="text-sm text-purple-700">
                        {Math.round((targetMonths / monthsToGoal) * 100)}% on track to meet your timeline
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
