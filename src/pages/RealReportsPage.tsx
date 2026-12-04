import React, { useEffect, useState } from 'react';
import { AlertTriangle, BarChart3, Download, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';

interface SummaryRecord {
  total_donations: number;
  total_quantity_donated: number;
  completed_deliveries: number;
  active_donors: number;
  verified_ngos: number;
  active_volunteers: number;
  category_distribution: Record<string, number>;
  status_distribution: Record<string, number>;
  monthly_donation_quantity: Record<string, number>;
  estimated_wastage_prevented_quantity: number;
  impact_method: string;
}

interface PredictionRecord {
  mode: string;
  message: string;
  training_records: number;
  predictions: Array<Record<string, unknown>>;
}

export const RealReportsPage: React.FC = () => {
  const [summary, setSummary] = useState<SummaryRecord | null>(null);
  const [prediction, setPrediction] = useState<PredictionRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await api.adminAnalytics() as unknown as SummaryRecord);
      setPrediction(await api.demandPrediction() as unknown as PredictionRecord);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const downloadCsv = () => {
    if (!summary) return;
    const rows = [
      ['Metric', 'Value'],
      ['Total donations', String(summary.total_donations)],
      ['Total quantity donated', String(summary.total_quantity_donated)],
      ['Completed deliveries', String(summary.completed_deliveries)],
      ['Active donors', String(summary.active_donors)],
      ['Verified NGOs', String(summary.verified_ngos)],
      ['Active volunteers', String(summary.active_volunteers)],
      ['Estimated wastage prevented quantity', String(summary.estimated_wastage_prevented_quantity)],
    ];
    const csv = rows.map(row => row.join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'foodrescue-analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <div className="rounded-2xl border border-navy-100 bg-white p-8 text-center text-sm text-navy-500">Loading reports...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-navy-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-extrabold text-navy-950">Analytics & Reports</h1><p className="mt-1 text-sm text-navy-500">Database-calculated operational totals</p></div>
        <div className="flex gap-2"><button onClick={load} className="flex items-center gap-2 rounded-xl border border-navy-200 bg-white px-3 py-2.5 text-xs font-bold text-navy-700"><RefreshCw className="h-4 w-4" />Refresh</button><button onClick={downloadCsv} disabled={!summary} className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"><Download className="h-4 w-4" />Export CSV</button></div>
      </div>

      {error && <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"><AlertTriangle className="h-4 w-4" />{error}</div>}

      {summary && (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Metric label="Total donations" value={summary.total_donations} />
            <Metric label="Quantity donated" value={summary.total_quantity_donated} />
            <Metric label="Completed deliveries" value={summary.completed_deliveries} />
            <Metric label="Verified NGOs" value={summary.verified_ngos} />
            <Metric label="Active donors" value={summary.active_donors} />
            <Metric label="Active volunteers" value={summary.active_volunteers} />
            <Metric label="Wastage prevented estimate" value={summary.estimated_wastage_prevented_quantity} />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Distribution title="Category distribution" values={summary.category_distribution} />
            <Distribution title="Donation status distribution" values={summary.status_distribution} />
          </div>

          <Distribution title="Monthly donation quantity" values={summary.monthly_donation_quantity} />

          <div className="rounded-2xl border border-navy-100 bg-navy-50 p-5 text-sm text-navy-700"><strong className="text-navy-950">Impact method:</strong> {summary.impact_method}</div>
        </>
      )}

      {prediction && (
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2"><BarChart3 className="h-5 w-5 text-brand-600" /><h2 className="font-extrabold text-navy-950">Food demand prediction</h2></div>
          <p className="mt-2 text-sm text-navy-600">{prediction.message}</p>
          <p className="mt-2 text-xs text-navy-400">Training records observed: {prediction.training_records} • Mode: {prediction.mode}</p>
          {prediction.predictions.length > 0 && <div className="mt-4 divide-y divide-navy-50">{prediction.predictions.map((item, index) => <div key={index} className="py-2 text-xs text-navy-700">{String(item.category)} — observed quantity {String(item.observed_quantity)}</div>)}</div>}
        </div>
      )}
    </div>
  );
};

const Metric: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><p className="text-2xl font-black text-navy-950">{value}</p><p className="mt-1 text-xs font-bold uppercase text-navy-400">{label}</p></div>
);

const Distribution: React.FC<{ title: string; values: Record<string, number> }> = ({ title, values }) => (
  <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-soft"><h2 className="font-extrabold text-navy-950">{title}</h2>{Object.keys(values).length === 0 ? <p className="mt-3 text-sm text-navy-500">No records available.</p> : <div className="mt-3 space-y-2">{Object.entries(values).map(([name, value]) => <div key={name} className="flex justify-between rounded-lg bg-navy-50 px-3 py-2 text-xs"><span className="font-semibold text-navy-700">{name}</span><strong className="text-navy-950">{value}</strong></div>)}</div>}</div>
);
