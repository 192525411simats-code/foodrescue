import React, { useState } from 'react';
import { 
  Settings, 
  Database, 
  Key, 
  CheckCircle2, 
  AlertTriangle, 
  RotateCcw, 
  ShieldCheck, 
  Copy, 
  Check, 
  ExternalLink,
  Flame,
  User
} from 'lucide-react';
import { store } from '../lib/store';
import { testSupabaseConnection, isSupabaseConfigured, supabaseUrl, supabaseAnonKey } from '../lib/supabase';

export const ProfileSettingsPage: React.FC = () => {
  const currentUser = store.getCurrentUser();
  const [url, setUrl] = useState(supabaseUrl || '');
  const [key, setKey] = useState(supabaseAnonKey || '');
  const [testResult, setTestResult] = useState<{ success: boolean; message: string; latencyMs?: number } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('foodrescue_supabase_url', url);
    localStorage.setItem('foodrescue_supabase_key', key);
    alert('Supabase settings saved. Reload page to re-initialize client connection.');
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    const res = await testSupabaseConnection();
    setTestResult(res);
    setIsTesting(false);
  };

  const handleResetData = () => {
    if (window.confirm('Reset all sample donors, receivers, requests, and routes in Chennai?')) {
      store.resetDemonstrationData();
      alert('Demonstration dataset reset to 5 donors and 5 receivers.');
    }
  };

  const sqlSchemaSummary = `-- FoodRescue Core Tables
CREATE TABLE organizations (...);
CREATE TABLE donations (...);
CREATE TABLE food_requests (...);
CREATE TABLE donor_receiver_matches (...);
CREATE TABLE deliveries (...);
-- Row Level Security & Triggers included in schema.sql`;

  const copySqlSchema = () => {
    navigator.clipboard.writeText(sqlSchemaSummary);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="pb-4 border-b border-navy-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Settings & Cloud Database Integration
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-navy-100 text-navy-800">
              Configuration
            </span>
          </div>
          <p className="text-xs sm:text-sm text-navy-600 mt-0.5">
            Manage organization credentials, connect live Supabase PostgreSQL instances, and reset demo data.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Organization & Profile */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-navy-100">
              <div className="w-12 h-12 rounded-2xl bg-navy-900 text-white flex items-center justify-center font-bold text-lg">
                {currentUser?.name[0] || 'A'}
              </div>
              <div>
                <h3 className="font-extrabold text-base text-navy-950">{currentUser?.name}</h3>
                <p className="text-xs text-navy-500">{currentUser?.email}</p>
                <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  {currentUser?.role} Role • Verified
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-navy-700">
              <div className="flex justify-between py-1 border-b border-navy-50">
                <span className="text-navy-400">Organization:</span>
                <span className="font-bold">{currentUser?.organizationName || 'Chennai Civic Network'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-navy-50">
                <span className="text-navy-400">Jurisdiction:</span>
                <span className="font-bold">Chennai Metropolitan Area, TN</span>
              </div>
              <div className="flex justify-between py-1 border-b border-navy-50">
                <span className="text-navy-400">Food Safety ID:</span>
                <span className="font-mono font-bold">FSSAI-TN-100293847</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-navy-400">Algorithm State:</span>
                <span className="text-emerald-700 font-bold">Real-time DAA Enabled</span>
              </div>
            </div>
          </div>

          {/* Reset Demo Data Card */}
          <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-3">
            <h4 className="font-bold text-sm text-navy-950">Demonstration Mode Reset</h4>
            <p className="text-xs text-navy-500 leading-relaxed">
              Restore the initial sample dataset containing the 5 Chennai donors (ABC Restaurant, Green Hotel, Fresh Bakery, College Canteen, City Catering) and 5 receivers.
            </p>
            <button
              onClick={handleResetData}
              className="px-4 py-2 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-800 font-bold text-xs border border-navy-200 transition-colors flex items-center gap-2"
            >
              <RotateCcw className="w-3.5 h-3.5 text-navy-600" />
              <span>Reset Sample Chennai Dataset</span>
            </button>
          </div>

        </div>

        {/* Right Column: Supabase Configuration */}
        <div className="lg:col-span-7 space-y-6">
          
          <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-navy-950">Supabase PostgreSQL Connection</h3>
                  <p className="text-xs text-navy-500">Connect to live cloud database or use local high-performance store</p>
                </div>
              </div>

              <div className="shrink-0">
                <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                  isSupabaseConfigured
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                    : 'bg-navy-100 text-navy-700'
                }`}>
                  {isSupabaseConfigured ? 'Cloud Connected' : 'Local Sandbox Store'}
                </span>
              </div>
            </div>

            {testResult && (
              <div className={`p-4 rounded-xl text-xs font-medium border flex items-start gap-2.5 ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}>
                {testResult.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-bold">{testResult.message}</p>
                  {testResult.latencyMs && (
                    <p className="text-[11px] opacity-80 mt-0.5">Roundtrip Latency: {testResult.latencyMs} ms</p>
                  )}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveSupabase} className="space-y-4 text-xs font-medium text-navy-700">
              <div>
                <label className="block text-navy-900 font-bold mb-1">Supabase Project URL</label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-navy-900 font-bold mb-1">Supabase Anon Public API Key</label>
                <input
                  type="password"
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  className="w-full px-3 py-2 rounded-xl border border-navy-200 focus:ring-2 focus:ring-brand-500 font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-4 py-2 rounded-xl bg-navy-100 hover:bg-navy-200 text-navy-800 font-bold text-xs transition-colors"
                >
                  {isTesting ? 'Testing Endpoint...' : 'Test Connection'}
                </button>

                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/20"
                >
                  Save Supabase Settings
                </button>
              </div>
            </form>

            {/* SQL Migration Script Notice */}
            <div className="pt-4 border-t border-navy-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-xs text-navy-900">PostgreSQL Database Schema (schema.sql):</span>
                <button
                  onClick={copySqlSchema}
                  className="flex items-center gap-1 text-[11px] font-semibold text-brand-600 hover:text-brand-700"
                >
                  {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSql ? 'Copied' : 'Copy SQL Summary'}</span>
                </button>
              </div>
              <p className="text-xs text-navy-500">
                A complete SQL migration script with 12 PostgreSQL tables, foreign key constraints, indexes, and Row Level Security (RLS) policies is included at <code className="bg-navy-100 px-1 py-0.5 rounded text-[11px] font-mono">src/sql/schema.sql</code> for your Supabase SQL Editor.
              </p>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
};
