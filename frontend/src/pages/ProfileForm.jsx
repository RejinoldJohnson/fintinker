import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../api/auth';
import { User, Briefcase, Target, DollarSign, TrendingUp } from 'lucide-react';

export default function ProfileForm({ onProfileComplete }) {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    employmentStatus: '',
    otherEmploymentStatus: '',
    primaryGoal: '',
    annualIncome: '',
    riskTolerance: ''
  });
  
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.age) newErrors.age = 'Age is required';
    else if (formData.age < 18 || formData.age > 120) newErrors.age = 'Please enter a valid age (18-120)';
    if (!formData.employmentStatus) newErrors.employmentStatus = 'Please select your employment status';
    if (formData.employmentStatus === 'other' && !formData.otherEmploymentStatus.trim()) newErrors.otherEmploymentStatus = 'Please specify your employment status';
    if (!formData.primaryGoal) newErrors.primaryGoal = 'Please select your primary financial goal';
    if (!formData.riskTolerance) newErrors.riskTolerance = 'Please select your risk tolerance';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      setSubmitMessage({ type: 'error', text: 'Please fix the errors above' });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage({ type: '', text: '' });

    try {
      const profileData = {
        full_name: formData.fullName,
        age: parseInt(formData.age),
        employment_status: formData.employmentStatus === 'other' ? formData.otherEmploymentStatus : formData.employmentStatus,
        primary_goal: formData.primaryGoal,
        annual_income: formData.annualIncome ? parseFloat(formData.annualIncome) : null,
        risk_tolerance: formData.riskTolerance
      };

      const response = await updateProfile(profileData, token);

      if (response.ok) {
        setSubmitMessage({ type: 'success', text: 'Profile updated successfully! Redirecting...' });
        setTimeout(() => onProfileComplete(), 2000);
      } else {
        const errorData = await response.json();
        setSubmitMessage({ type: 'error', text: errorData.detail || 'Failed to update profile' });
      }
    } catch (error) {
      setSubmitMessage({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-900 mb-3">Welcome to FinTinker</h1>
            <p className="text-gray-600 text-lg">Let's personalize your financial journey</p>
          </div>

          {submitMessage.text && (
            <div className={`mb-6 p-4 rounded-lg ${
              submitMessage.type === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {submitMessage.text}
            </div>
          )}

          <div className="space-y-8">
            <div>
              <label htmlFor="fullName" className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <User className="w-4 h-4 mr-2 text-emerald-600" /> Full Name *
              </label>
              <input
                type="text" id="fullName" name="fullName" value={formData.fullName} onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your full name"
              />
              {errors.fullName && <p className="text-red-600 text-sm mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="age" className="form-label">Age *</label>
              <input
                type="number" id="age" name="age" value={formData.age} onChange={handleInputChange}
                min="18" max="120"
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${errors.age ? 'border-red-500' : 'border-gray-300'}`}
                placeholder="Enter your age"
              />
              {errors.age && <p className="text-red-600 text-sm mt-1">{errors.age}</p>}
            </div>

            <div>
              <label htmlFor="employmentStatus" className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <Briefcase className="w-4 h-4 mr-2 text-emerald-600" /> Employment Status *
              </label>
              <select
                id="employmentStatus" name="employmentStatus" value={formData.employmentStatus} onChange={handleInputChange}
                className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${errors.employmentStatus ? 'border-red-500' : 'border-gray-300'}`}
              >
                <option value="">-- Please select --</option>
                <option value="employed_full_time">Employed Full-Time</option>
                <option value="employed_part_time">Employed Part-Time</option>
                <option value="self_employed">Self-Employed / Freelancer</option>
                <option value="student">Student</option>
                <option value="unemployed">Unemployed</option>
                <option value="other">Other</option>
              </select>
              {errors.employmentStatus && <p className="text-red-600 text-sm mt-1">{errors.employmentStatus}</p>}
            </div>

            {formData.employmentStatus === 'other' && (
              <div className="pl-6 border-l-4 border-emerald-200">
                <label htmlFor="otherEmploymentStatus" className="text-sm font-semibold text-gray-700 mb-2 block">Please specify *</label>
                <input
                  type="text" id="otherEmploymentStatus" name="otherEmploymentStatus" value={formData.otherEmploymentStatus} onChange={handleInputChange}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all ${errors.otherEmploymentStatus ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="e.g., Retired, Homemaker"
                />
                {errors.otherEmploymentStatus && <p className="text-red-600 text-sm mt-1">{errors.otherEmploymentStatus}</p>}
              </div>
            )}

            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                <Target className="w-4 h-4 mr-2 text-emerald-600" /> Primary Financial Goal *
              </label>
              <div className="space-y-3">
                {[
                  { value: 'large_purchase', label: 'Saving for a large purchase (car, house)' },
                  { value: 'emergency_fund', label: 'Building an emergency fund' },
                  { value: 'retirement', label: 'Investing for retirement' },
                  { value: 'debt', label: 'Paying off debt' }
                ].map((goal) => (
                  <label key={goal.value} className="flex items-start p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-emerald-50 transition-colors">
                    <input
                      type="radio" name="primaryGoal" value={goal.value} checked={formData.primaryGoal === goal.value} onChange={handleInputChange}
                      className="mt-1 text-emerald-600 focus:ring-emerald-500"
                    />
                    <span className="ml-3 text-gray-700">{goal.label}</span>
                  </label>
                ))}
              </div>
              {errors.primaryGoal && <p className="text-red-600 text-sm mt-1">{errors.primaryGoal}</p>}
            </div>

            <div>
              <label htmlFor="annualIncome" className="flex items-center text-sm font-semibold text-gray-700 mb-2">
                <DollarSign className="w-4 h-4 mr-2 text-emerald-600" /> Annual Income <span className="text-gray-400 ml-1">(Optional)</span>
              </label>
              <input
                type="number" id="annualIncome" name="annualIncome" value={formData.annualIncome} onChange={handleInputChange}
                min="0" step="1000"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                placeholder="e.g., 50000"
              />
              <p className="text-gray-500 text-xs mt-1">This helps us provide better financial advice</p>
            </div>

            <div>
              <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                <TrendingUp className="w-4 h-4 mr-2 text-emerald-600" /> Risk Tolerance *
              </label>
              <div className="space-y-3">
                {[
                  { value: 'low', label: 'Low', desc: 'I prefer safe, stable growth' },
                  { value: 'medium', label: 'Medium', desc: "I'm willing to take some risks for better returns" },
                  { value: 'high', label: 'High', desc: "I'm comfortable with high risk for high potential returns" }
                ].map((risk) => (
                  <label key={risk.value} className="flex items-start p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-emerald-50 transition-colors">
                    <input
                      type="radio" name="riskTolerance" value={risk.value} checked={formData.riskTolerance === risk.value} onChange={handleInputChange}
                      className="mt-1 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="ml-3">
                      <div className="text-gray-900 font-medium">{risk.label}</div>
                      <div className="text-gray-600 text-sm">{risk.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.riskTolerance && <p className="text-red-600 text-sm mt-1">{errors.riskTolerance}</p>}
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-semibold py-4 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center text-lg shadow-lg"
            >
              {isSubmitting ? 'Submitting...' : 'Complete Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
