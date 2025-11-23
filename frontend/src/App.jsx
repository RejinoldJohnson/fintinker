import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import SignupPage from './pages/SignupPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ProfileForm from './pages/ProfileForm.jsx';
import HomePage from './pages/HomePage.jsx';
import TinkerPage from './pages/TinkerPage.jsx';

function AppContent() {
  const { token, user, isProfileComplete } = useAuth();
  const [currentPage, setCurrentPage] = useState('login');
  const [pageProps, setPageProps] = useState({});

  useEffect(() => {
    if (token && user) {
      // If the user is logged in, decide where to go
      setCurrentPage(isProfileComplete ? 'home' : 'profile');
    } else {
      // If the user is logged out, always go to the login page
      setCurrentPage('login');
    }
  }, [token, user, isProfileComplete]);

  const handleNavigate = (page, props = {}) => {
    setCurrentPage(page);
    setPageProps(props);
  };

  if (currentPage === 'signup') {
    return <SignupPage onNavigate={handleNavigate} />;
  }

  if (currentPage === 'profile' && (token || user)) {
    return <ProfileForm onProfileComplete={() => handleNavigate('home')} />;
  }

  if (currentPage === 'home' && (token || user)) {
    return <HomePage onNavigate={handleNavigate} />;
  }

  if (currentPage === 'tinker' && (token || user)) {
    return <TinkerPage onNavigate={handleNavigate} {...pageProps} />;
  }

  return <LoginPage onNavigate={handleNavigate} />;
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
