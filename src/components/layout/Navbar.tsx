import React, { useState } from 'react';
import { 
  HeartHandshake, 
  Bell, 
  Flame, 
  ShieldCheck, 
  User, 
  Check, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { store } from '../../lib/store';
import { clearAuth, getStoredUser } from '../../lib/api';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab }) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const currentUser = getStoredUser();
  const emergencyMode = store.isEmergencyMode();
  const notifications = store.getNotifications();
  const unreadCount = notifications.filter(n => !n.read).length;

  const handleEmergencyToggle = () => {
    store.toggleEmergencyMode();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-navy-100 shadow-soft-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div 
          onClick={() => setCurrentTab('landing')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-navy-950">Food<span className="text-brand-600">Rescue</span></span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                DAA Engine
              </span>
            </div>
            <p className="text-[10px] text-navy-400 font-medium hidden sm:block">Intelligent Algorithmic Food Redistribution</p>
          </div>
        </div>

        {/* Center / Action Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Emergency Mode Toggle */}
          <button
            onClick={handleEmergencyToggle}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
              emergencyMode
                ? 'bg-red-600 text-white animate-pulse shadow-red-500/30 ring-2 ring-red-400'
                : 'bg-navy-50 text-navy-700 hover:bg-navy-100 border border-navy-200'
            }`}
            title="Toggle Disaster / Emergency Distribution Mode"
          >
            <Flame className={`w-3.5 h-3.5 ${emergencyMode ? 'text-amber-200 animate-bounce' : 'text-navy-500'}`} />
            <span className="hidden sm:inline">Emergency Mode:</span>
            <span>{emergencyMode ? 'ACTIVE' : 'OFF'}</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="relative p-2 rounded-xl text-navy-600 hover:text-navy-900 hover:bg-navy-100 transition-colors"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-soft-xl border border-navy-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-navy-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-navy-900">Notifications</span>
                    <span className="text-xs bg-navy-100 text-navy-700 px-2 py-0.5 rounded-full font-semibold">
                      {notifications.length}
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => store.markAllNotificationsRead()}
                      className="text-xs text-brand-600 hover:text-brand-700 font-semibold"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-navy-50 py-2">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-navy-400 text-center py-6">No notifications yet</p>
                  ) : (
                    notifications.map(n => (
                      <div
                        key={n.id}
                        onClick={() => store.markNotificationRead(n.id)}
                        className={`py-2.5 px-2 rounded-lg cursor-pointer transition-colors ${
                          !n.read ? 'bg-brand-50/50' : 'hover:bg-navy-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-navy-900">{n.title}</p>
                          <span className="text-[10px] text-navy-400 shrink-0">
                            {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-xs text-navy-600 mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Account Button */}
          <button
            onClick={() => {
              if (currentUser) {
                clearAuth();
                window.location.reload();
              } else {
                setCurrentTab('login');
              }
            }}
            className="flex items-center gap-2 rounded-xl border border-navy-200 bg-navy-100/80 px-3 py-2 text-xs font-bold text-navy-800"
          >
            <User className="h-4 w-4" />
            {currentUser ? `${currentUser.full_name} • ${currentUser.role}` : 'Login'}
          </button>

        </div>

      </div>
    </header>
  );
};
