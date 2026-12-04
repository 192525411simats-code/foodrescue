import React from 'react';
import { 
  Home, 
  Utensils, 
  Users, 
  Truck, 
  ShieldCheck, 
  Sparkles, 
  Cpu, 
  MapPin, 
  FlaskConical, 
  BarChart3, 
  Settings, 
  Globe, 
  Lock,
  Leaf,
  Bell
} from 'lucide-react';
import { getStoredUser } from '../../lib/api';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, setCurrentTab }) => {
  const currentUser = getStoredUser();

  const navItems = [
    { id: 'landing', label: 'Public Portal', icon: Home, badge: 'Public' },
    { id: 'donor', label: 'Donor Dashboard', icon: Utensils, role: 'donor' },
    { id: 'receiver', label: 'Receiver Dashboard', icon: Users, role: 'receiver' },
    { id: 'delivery', label: 'Delivery & Maps', icon: Truck, role: 'delivery' },
    { id: 'admin', label: 'Admin Dashboard', icon: ShieldCheck, role: 'admin' },
    { id: 'matching', label: 'Smart DAA Matching', icon: Sparkles, highlight: true },
    { id: 'algorithms', label: 'DAA Algorithms', icon: Cpu },
    { id: 'benchmark', label: 'DAA Performance Lab', icon: FlaskConical },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Profile & Settings', icon: Settings },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const visibleNavItems = currentUser
    ? navItems
    : navItems.filter(item => item.id === 'landing' || item.id === 'matching' || item.id === 'algorithms' || item.id === 'benchmark');

  return (
    <aside className="w-64 bg-white border-r border-navy-100 flex flex-col shrink-0 min-h-[calc(100vh-4rem)]">
      
      {/* Current Context Pill */}
      <div className="p-4 border-b border-navy-50">
        <div className="bg-navy-50/80 rounded-xl p-3 border border-navy-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Active Workspace</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
            <p className="text-xs font-bold text-navy-900 truncate">
              {currentUser?.full_name || currentUser?.email || 'Public Visitor'}
            </p>
          </div>
          <div className="mt-1 flex items-center justify-between text-[11px] text-navy-500">
            <span className="capitalize">{currentUser?.role} Role</span>
            <span className="text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded text-[10px] border border-emerald-200">
              Verified
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        <p className="px-3 py-1.5 text-[10px] font-bold text-navy-400 uppercase tracking-wider">
          Redistribution Workflow
        </p>

        {visibleNavItems.map(item => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          const isUserRole = currentUser?.role === item.role;

          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-brand-500 text-white shadow-sm shadow-brand-500/25'
                  : 'text-navy-700 hover:bg-navy-50 hover:text-navy-950'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-brand-600' : 'text-navy-400'}`} />
                <span>{item.label}</span>
              </div>

              {item.highlight && !isActive && (
                <span className="text-[9px] font-extrabold uppercase bg-brand-100 text-brand-800 px-1.5 py-0.5 rounded-full border border-brand-200">
                  Core
                </span>
              )}

              {isUserRole && !isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
              )}
            </button>
          );
        })}
      </nav>

      {/* UN Sustainable Development Goals (SDG) Alignment Banner */}
      <div className="p-4 border-t border-navy-100 bg-navy-50/50">
        <div className="flex items-center gap-2 mb-2">
          <Leaf className="w-3.5 h-3.5 text-brand-600" />
          <p className="text-[11px] font-bold text-navy-900 uppercase tracking-tight">SDG Target Alignment</p>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="bg-red-500 text-white rounded p-1.5 text-center">
            <p className="text-[9px] font-bold">SDG 2</p>
            <p className="text-[8px] opacity-90">Zero Hunger</p>
          </div>
          <div className="bg-amber-600 text-white rounded p-1.5 text-center">
            <p className="text-[9px] font-bold">SDG 12</p>
            <p className="text-[8px] opacity-90">Consumption</p>
          </div>
          <div className="bg-orange-500 text-white rounded p-1.5 text-center">
            <p className="text-[9px] font-bold">SDG 11</p>
            <p className="text-[8px] opacity-90">Cities</p>
          </div>
          <div className="bg-navy-800 text-white rounded p-1.5 text-center">
            <p className="text-[9px] font-bold">SDG 17</p>
            <p className="text-[8px] opacity-90">Partnerships</p>
          </div>
        </div>
        <p className="text-[10px] text-navy-400 text-center mt-2">
          FoodRescue Algorithmic Framework v1.0
        </p>
      </div>

    </aside>
  );
};
