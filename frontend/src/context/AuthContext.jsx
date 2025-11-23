import React, { createContext, useState, useContext } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isProfileComplete, setIsProfileComplete] = useState(false);

  const loginUser = (jwt, userData, profileStatus) => {
    setToken(jwt);
    setUser(userData);
    setIsProfileComplete(profileStatus);
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setIsProfileComplete(false);
  };

  return (
    <AuthContext.Provider value={{ token, user, isProfileComplete, loginUser, logout, loading, setLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
