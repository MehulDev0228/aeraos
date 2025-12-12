import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import AuthView from './components/AuthView';
import UserDashboard from './components/UserDashboard';
import DeveloperDashboard from './components/DeveloperDashboard';
import { ViewState, UserRole } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('LANDING');
  const [userRole, setUserRole] = useState<UserRole>(null);

  // Router Logic
  const handleLaunch = () => {
    setCurrentView('AUTH');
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
  };

  return (
    <div className="bg-black text-white w-screen h-screen">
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
