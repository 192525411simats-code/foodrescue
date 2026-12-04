import React, { useState, useEffect } from 'react';
import { store } from './lib/store';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { DonorDashboard } from './pages/DonorDashboard';
import { ReceiverDashboard } from './pages/ReceiverDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { SmartMatchingPage } from './pages/SmartMatchingPage';
import { AlgorithmAnalysisPage } from './pages/AlgorithmAnalysisPage';
import { DeliveryMapPage } from './pages/DeliveryMapPage';
import { PerformanceLabPage } from './pages/PerformanceLabPage';
import { ReportsAnalyticsPage } from './pages/ReportsAnalyticsPage';
import { ProfileSettingsPage } from './pages/ProfileSettingsPage';
import { LoginPage } from './pages/LoginPage';
import { api, clearAuth, getStoredUser, AuthUser } from './lib/api';
import { RealDonorDashboard } from './pages/RealDonorDashboard';
import { RealNgoDashboard } from './pages/RealNgoDashboard';
import { RealVolunteerDashboard } from './pages/RealVolunteerDashboard';
import { RealAdminDashboard } from './pages/RealAdminDashboard';
import { NotificationsPage } from './pages/NotificationsPage';
import { RealReportsPage } from './pages/RealReportsPage';
import { RealSettingsPage } from './pages/RealSettingsPage';

export const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<string>(getStoredUser() ? 'landing' : 'login');
  const [, setTick] = useState(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(getStoredUser());

  // Subscribe to store updates for real-time reactive UI
  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setTick(t => t + 1);
    });
    return unsubscribe;
  }, []);

  // Check for stored user on initial load
  useEffect(() => {
    api.me()
      .then(setAuthUser)
      .catch(() => {
        clearAuth();
        setAuthUser(null);
        setCurrentTab('login');
      });
  }, []);

  const handleLogout = () => {
    clearAuth();
    setAuthUser(null);
    setCurrentTab('login');
  };

  const protectedRoleTab = (_tabRole: 'donor' | 'ngo' | 'volunteer' | 'admin', content: React.ReactNode) => {
    if (!authUser) return null;
    return content;
  };

  const renderContent = () => {
    switch (currentTab) {
      case 'landing':
        return <LandingPage setCurrentTab={setCurrentTab} />;
      case 'donor':
        return protectedRoleTab('donor', <RealDonorDashboard />);
      case 'receiver':
        return protectedRoleTab('ngo', <RealNgoDashboard />);
      case 'admin':
        return protectedRoleTab('admin', <RealAdminDashboard />);
      case 'matching':
        return <SmartMatchingPage setCurrentTab={setCurrentTab} />;
      case 'algorithms':
        return <AlgorithmAnalysisPage />;
      case 'delivery':
        return protectedRoleTab('volunteer', <RealVolunteerDashboard />);
      case 'benchmark':
        return <PerformanceLabPage />;
      case 'reports':
        return authUser ? <RealReportsPage /> : null;
      case 'settings':
        return authUser ? <RealSettingsPage onLogout={handleLogout} /> : null;
      case 'login':
        return (
          <LoginPage
            onAuthenticated={(user) => {
              setAuthUser(user);
              setCurrentTab(user.role === 'ngo' ? 'receiver' : user.role === 'volunteer' ? 'delivery' : user.role);
            }}
            onBack={() => setCurrentTab('login')}
          />
        );
      case 'notifications':
        return authUser ? <NotificationsPage /> : null;
      default:
        return <LandingPage setCurrentTab={setCurrentTab} />;
    }
  };

  if (currentTab === 'login' || !authUser) {
    return (
      <LoginPage
        onAuthenticated={(user) => {
          setAuthUser(user);
          setCurrentTab(user.role === 'ngo' ? 'receiver' : user.role === 'volunteer' ? 'delivery' : user.role);
        }}
        onBack={() => setCurrentTab('login')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-navy-50 text-navy-900 selection:bg-brand-100 selection:text-brand-900">
      <Navbar currentTab={currentTab} setCurrentTab={setCurrentTab} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar currentTab={currentTab} setCurrentTab={setCurrentTab} />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-[calc(100vw-16rem)] min-h-[calc(100vh-4rem)]">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
