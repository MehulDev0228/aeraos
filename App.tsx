import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthView from './components/AuthView';
import UserDashboard from './components/UserDashboard';
import DeveloperDashboard from './components/DeveloperDashboard';
import IntroSequence from './components/IntroSequence';
import { ViewState, UserRole } from './types';
import { setTokens, isAuthenticated, getAccessToken } from './utils/auth';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('LANDING');
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [introComplete, setIntroComplete] = useState(false);

  useEffect(() => {
    // 1. Check URL for auth tokens (OAuth callback)
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');

    if (accessToken && refreshToken) {
      setTokens(accessToken, refreshToken);
      // Clear URL
      window.history.replaceState({}, document.title, window.location.pathname);
      handleLogin('USER');
      setIntroComplete(true); // Skip intro on auth callback
    } else if (isAuthenticated()) {
       // Auto-login logic could go here
    }
    
    // Check if we already showed intro in this session
    if (sessionStorage.getItem('aera_intro_shown')) {
        setIntroComplete(true);
    }
  }, []);

  // Router Logic
  const handleLaunch = () => {
    if (isAuthenticated()) {
        handleLogin('USER');
    } else {
        setCurrentView('AUTH');
    }
  };

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    if (role === 'USER') {
      setCurrentView('DASHBOARD_USER');
    } else {
      setCurrentView('DASHBOARD_DEV');
    }
  };

  const handleLogout = () => {
    setUserRole(null);
    setCurrentView('LANDING');
    localStorage.clear();
  };
  
  const handleIntroFinish = () => {
      setIntroComplete(true);
      sessionStorage.setItem('aera_intro_shown', 'true');
  };

  if (!introComplete) {
      return <IntroSequence onComplete={handleIntroFinish} />;
  }

  return (
    <div className="bg-black text-white w-screen h-screen animate-in fade-in duration-1000">
      {currentView === 'LANDING' && (
        <LandingPage onLaunch={handleLaunch} />
      )}
      
      {currentView === 'AUTH' && (
        <AuthView 
          onLogin={handleLogin} 
          onBack={() => setCurrentView('LANDING')} 
        />
      )}

      {currentView === 'DASHBOARD_USER' && (
        <UserDashboard onLogout={handleLogout} />
      )}

      {currentView === 'DASHBOARD_DEV' && (
        <DeveloperDashboard onLogout={handleLogout} />
      )}
    </div>
  );
}