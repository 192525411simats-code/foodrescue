import React from 'react';
import { 
  ShieldCheck, 
  Users, 
  Building2, 
  Package, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Activity,
  FileCheck,
  XCircle,
  Cpu
} from 'lucide-react';
import { store } from '../lib/store';
import { MetricCard } from '../components/common/MetricCard';

export const AdminDashboard: React.FC = () => {
  const organizations = store.getOrganizations();
  const donations = store.getDonations();
  const requests = store.getRequests();
  const deliveries = store.getDeliveries();
  const algorithmLogs = store.getAlgorithmLogs();

  const verifiedDonors = organizations.filter(o => o.role === 'donor' && o.isVerified);
  const verifiedReceivers = organizations.filter(o => o.role === 'receiver' && o.isVerified);
  const pendingOrgs = organizations.filter(o => !o.isVerified);
  const completedDeliveries = deliveries.filter(d => d.status === 'Delivered');
  const expiredDonations = donations.filter(d => d.status === 'Expired');

  const handleToggleVerification = (orgId: string, currentStatus: boolean) => {
    store.verifyOrganization(orgId, !currentStatus);
  };

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="pb-4 border-b border-navy-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Administrative Command Center
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-navy-900 text-white">
              Super Admin
            </span>
          </div>
          <p className="text-xs sm:text-sm text-navy-600 mt-1">
            Audit food safety standards, verify donor & NGO credentials, and monitor algorithmic matching execution logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-xs font-bold text-navy-700">Chennai Live Mesh Active</span>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Verified Donors"
          value={verifiedDonors.length}
          subtitle="Restaurants, hotels & canteens"
          icon={Building2}
          accentColor="green"
        />
        <MetricCard
          title="Verified Receivers"
          value={verifiedReceivers.length}
          subtitle="Registered NGOs & shelters"
          icon={Users}
          accentColor="blue"
        />
        <MetricCard
          title="Completed Deliveries"
          value={completedDeliveries.length}
          subtitle="Zero food waste achieved"
          icon={CheckCircle2}
          accentColor="purple"
        />
        <MetricCard
          title="Safety Interceptions"
          value={expiredDonations.length}
          subtitle="Expired food filtered by DAA"
          icon={ShieldCheck}
          accentColor="amber"
        />
      </div>

      {/* Verification Queue Section */}
      <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg text-navy-950">Organization Verification Directory</h3>
            <p className="text-xs text-navy-500 mt-0.5">
              Only verified entities participate in automated DAA matching calculations
            </p>
          </div>
          <span className="text-xs font-bold text-navy-600 bg-navy-100 px-2.5 py-1 rounded-full">
            {organizations.length} Total Partners
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-navy-700">
            <thead className="bg-navy-50 text-navy-500 uppercase font-bold text-[10px] tracking-wider border-y border-navy-100">
              <tr>
                <th className="py-3 px-4">Organization Name</th>
                <th className="py-3 px-4">Role & Type</th>
                <th className="py-3 px-4">Registration / FSSAI</th>
                <th className="py-3 px-4">Location (Chennai)</th>
                <th className="py-3 px-4">Contact</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              {organizations.map(org => (
                <tr key={org.id} className="hover:bg-navy-50/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-navy-950">{org.name}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-semibold uppercase ${
                      org.role === 'donor' ? 'bg-emerald-50 text-emerald-800' : 'bg-blue-50 text-blue-800'
                    }`}>
                      {org.role}: {org.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-navy-600">{org.registrationNumber}</td>
                  <td className="py-3 px-4">{org.location.address}</td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-navy-900">{org.contactPerson}</p>
                    <p className="text-[11px] text-navy-500">{org.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      org.isVerified 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}>
                      {org.isVerified ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <AlertTriangle className="w-3 h-3 text-amber-600" />}
                      {org.isVerified ? 'Verified' : 'Pending Review'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleToggleVerification(org.id, org.isVerified)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                        org.isVerified
                          ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      }`}
                    >
                      {org.isVerified ? 'Revoke Verification' : 'Approve & Verify'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Algorithm Execution Logs Monitor */}
      <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-brand-600" />
            <div>
              <h3 className="font-extrabold text-lg text-navy-950">Real-Time DAA Algorithm Execution Logs</h3>
              <p className="text-xs text-navy-500 mt-0.5">Sub-millisecond performance auditing of algorithmic solvers</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-navy-500">
            {algorithmLogs.length} logged runs
          </span>
        </div>

        {algorithmLogs.length === 0 ? (
          <div className="text-center py-8 text-navy-400 text-xs">
            No algorithm executions logged yet. Run smart matching from the "Smart DAA Matching" tab to generate live telemetry.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-navy-700">
              <thead className="bg-navy-50 text-navy-500 uppercase font-bold text-[10px] tracking-wider border-y border-navy-100">
                <tr>
                  <th className="py-2.5 px-4">Algorithm Name</th>
                  <th className="py-2.5 px-4">Input Size</th>
                  <th className="py-2.5 px-4">Output Count</th>
                  <th className="py-2.5 px-4">Execution Time</th>
                  <th className="py-2.5 px-4">Optimality Score</th>
                  <th className="py-2.5 px-4 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-50 font-mono">
                {algorithmLogs.map(log => (
                  <tr key={log.id} className="hover:bg-navy-50/50">
                    <td className="py-2.5 px-4 font-sans font-bold text-navy-950">{log.algorithmName}</td>
                    <td className="py-2.5 px-4">{log.inputSize} nodes/bundles</td>
                    <td className="py-2.5 px-4 text-brand-600 font-bold">{log.outputCount} matches</td>
                    <td className="py-2.5 px-4 text-navy-900 font-bold">{log.executionTimeMs} ms</td>
                    <td className="py-2.5 px-4">
                      <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        {log.optimalityScore.toFixed(1)}%
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-right text-navy-500 font-sans text-[11px]">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
