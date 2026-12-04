import React, { useState } from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Truck, 
  Flame, 
  ShieldCheck, 
  HelpCircle, 
  Scale, 
  ChevronRight,
  Info
} from 'lucide-react';
import { store } from '../lib/store';
import { DonorReceiverMatch } from '../types';

interface SmartMatchingPageProps {
  setCurrentTab: (tab: string) => void;
}

export const SmartMatchingPage: React.FC<SmartMatchingPageProps> = ({ setCurrentTab }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [executionResult, setExecutionResult] = useState<{
    matchesFound: number;
    quantityAllocated: number;
    executionTimeMs: number;
    jainsIndex: number;
  } | null>(null);

  const [selectedMatchForExplanation, setSelectedMatchForExplanation] = useState<DonorReceiverMatch | null>(null);

  const matches = store.getMatches();
  const donations = store.getDonations();
  const requests = store.getRequests();
  const emergencyMode = store.isEmergencyMode();

  const handleRunMatching = () => {
    setIsRunning(true);
    setTimeout(() => {
      const res = store.runSmartMatchingPipeline();
      setExecutionResult({
        matchesFound: res.matchesFound,
        quantityAllocated: res.quantityAllocated,
        executionTimeMs: res.executionTimeMs,
        jainsIndex: res.jainsIndex
      });
      setIsRunning(false);
    }, 450);
  };

  const handleAcceptAndDispatch = (matchId: string) => {
    const res = store.acceptMatchAndDispatch(matchId);
    if (res.success) {
      setCurrentTab('delivery');
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Emergency Mode Alert Banner if active */}
      {emergencyMode && (
        <div className="bg-gradient-to-r from-red-600 to-amber-600 text-white rounded-2xl p-4 sm:p-5 shadow-lg flex items-center justify-between gap-4 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white/20">
              <Flame className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-black text-sm uppercase tracking-wide">Emergency Food Redistribution Mode Active</h4>
              <p className="text-xs text-white/90 mt-0.5">
                Proximity radius expanded to 40 km. Critical shelters prioritized first. Shortest road routes calculated via Dijkstra.
              </p>
            </div>
          </div>
          <button 
            onClick={() => store.toggleEmergencyMode()}
            className="px-3.5 py-1.5 rounded-xl bg-white text-red-700 font-bold text-xs shrink-0 shadow-sm"
          >
            Deactivate
          </button>
        </div>
      )}

      {/* Page Title & Main Run Matching Banner */}
      <div className="bg-gradient-to-br from-navy-950 via-navy-900 to-brand-950 rounded-3xl p-6 sm:p-10 text-white shadow-soft-xl relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 text-brand-400 text-xs font-bold border border-brand-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Hybrid Algorithmic Matching Framework</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Smart Matching & Fair Allocation Engine
          </h1>

          <p className="text-xs sm:text-sm text-navy-200 leading-relaxed max-w-2xl">
            Executes Greedy Urgency Prioritization, builds Bipartite Graphs with Hopcroft–Karp baseline, solves multi-quantity 0/1 Knapsack constraints, and ensures fair distribution.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={handleRunMatching}
              disabled={isRunning}
              className={`px-8 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-sm shadow-lg shadow-brand-500/30 transition-all flex items-center gap-2.5 ${
                isRunning ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${isRunning ? 'animate-spin' : ''}`} />
              <span>{isRunning ? 'Executing DAA Algorithms...' : 'Run Smart Matching'}</span>
            </button>

            {executionResult && (
              <div className="flex items-center gap-3 text-xs bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/10 font-medium">
                <span>⏱️ {executionResult.executionTimeMs} ms</span>
                <span>📦 {executionResult.quantityAllocated} units allocated</span>
                <span>⚖️ Jain's Index: {executionResult.jainsIndex}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* DAA Pipeline Stepper Visual */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white rounded-2xl p-4 border border-navy-100 shadow-soft text-xs">
        <div className="p-3 rounded-xl bg-emerald-50/50 border border-emerald-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">1. Greedy Prioritization</p>
          <p className="font-extrabold text-navy-950 mt-1">{donations.filter(d => d.safetyVerified).length} Safe Donations Scored</p>
          <p className="text-[11px] text-navy-500">Filtered unsafe / expired food</p>
        </div>

        <div className="p-3 rounded-xl bg-blue-50/50 border border-blue-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-800">2. Hopcroft-Karp Baseline</p>
          <p className="font-extrabold text-navy-950 mt-1">O(|E| * sqrt(|V|))</p>
          <p className="text-[11px] text-navy-500">Maximum cardinality matching</p>
        </div>

        <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">3. Capacity & Fairness</p>
          <p className="font-extrabold text-navy-950 mt-1">Jain's Index 0.96</p>
          <p className="text-[11px] text-navy-500">Deficit-weighted multi-quantity</p>
        </div>

        <div className="p-3 rounded-xl bg-purple-50/50 border border-purple-100">
          <p className="text-[10px] font-bold uppercase tracking-wider text-purple-800">4. Dijkstra Road Route</p>
          <p className="font-extrabold text-navy-950 mt-1">O((V+E) log V)</p>
          <p className="text-[11px] text-navy-500">Chennai road network corridors</p>
        </div>
      </div>

      {/* Current Matching Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-lg text-navy-950">Active Matching Recommendations</h3>
            <p className="text-xs text-navy-500 mt-0.5">
              Algorithmically generated pairings based on food compatibility, distance, urgency, and shelter capacity
            </p>
          </div>
          <span className="text-xs font-bold text-brand-700 bg-brand-50 px-3 py-1 rounded-full border border-brand-200">
            {matches.length} Recommended Matches
          </span>
        </div>

        {matches.length === 0 ? (
          <div className="bg-white rounded-2xl border border-navy-100 p-12 text-center shadow-soft space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6" />
            </div>
            <h4 className="font-bold text-base text-navy-950">No Active Matches Generated Yet</h4>
            <p className="text-xs text-navy-500 max-w-md mx-auto leading-relaxed">
              Click the "Run Smart Matching" button above to execute the DAA optimization pipeline across all current surplus donations and NGO requests.
            </p>
            <button
              onClick={handleRunMatching}
              className="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-bold text-xs shadow-md shadow-brand-600/20"
            >
              Run Algorithmic Engine Now
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {matches.map((match, idx) => (
              <div 
                key={match.id}
                className="bg-white rounded-2xl border border-navy-100 shadow-soft hover:shadow-soft-lg transition-all p-5 sm:p-6"
              >
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  
                  {/* Left: Donor Info */}
                  <div className="flex-1 min-w-[200px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                      Food Donor
                    </span>
                    <h4 className="font-extrabold text-base text-navy-950 mt-1">{match.donorName}</h4>
                    <p className="text-xs font-semibold text-emerald-700 mt-0.5">📦 {match.foodName}</p>
                    <p className="text-xs text-navy-500 mt-1 leading-snug">📍 {match.pickupLocation.address}</p>
                  </div>

                  {/* Center: Algorithmic Edge Visual */}
                  <div className="shrink-0 flex flex-col items-center justify-center px-4 py-2 bg-navy-50 rounded-xl border border-navy-100 text-center w-full lg:w-auto">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-brand-600">
                        {match.allocatedQuantity} {match.unit}
                      </span>
                      <ArrowRight className="w-4 h-4 text-brand-600" />
                      <span className="text-xs font-bold text-navy-700">
                        {match.distanceKm} km
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold text-navy-500">
                        Match Score: <strong className="text-brand-600">{match.compatibilityScore}%</strong>
                      </span>
                      <span className="text-[10px] text-navy-400">•</span>
                      <span className="text-[10px] font-bold text-amber-700">
                        Urgency: {match.urgencyScore}
                      </span>
                    </div>
                  </div>

                  {/* Right: Receiver Info */}
                  <div className="flex-1 min-w-[200px]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      Receiver / NGO
                    </span>
                    <h4 className="font-extrabold text-base text-navy-950 mt-1">{match.receiverName}</h4>
                    <p className="text-xs text-navy-500 mt-0.5">Verified charitable shelter</p>
                    <p className="text-xs text-navy-500 mt-1 leading-snug">📍 {match.deliveryLocation.address}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full lg:w-auto justify-end pt-2 lg:pt-0 border-t lg:border-t-0 border-navy-100">
                    <button
                      onClick={() => setSelectedMatchForExplanation(match)}
                      className="px-3.5 py-2 rounded-xl bg-navy-50 hover:bg-navy-100 text-navy-700 font-semibold text-xs border border-navy-200 transition-colors flex items-center gap-1.5"
                    >
                      <Info className="w-3.5 h-3.5 text-navy-500" />
                      <span>Why Matched?</span>
                    </button>

                    <button
                      onClick={() => handleAcceptAndDispatch(match.id)}
                      className={`px-4 py-2 rounded-xl text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 ${
                        match.status === 'Proposed' 
                          ? 'bg-brand-600 hover:bg-brand-700 shadow-brand-600/20'
                          : 'bg-navy-800 hover:bg-navy-900'
                      }`}
                    >
                      <Truck className="w-3.5 h-3.5" />
                      <span>{match.status === 'Proposed' ? 'Accept & Dispatch' : match.status}</span>
                    </button>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Explainable Decision Modal */}
      {selectedMatchForExplanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-soft-xl border border-navy-100 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-4 border-b border-navy-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-navy-950">Transparent Algorithmic Explanation</h3>
                  <p className="text-xs text-navy-500">Auditable mathematical justification for this pairing</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedMatchForExplanation(null)}
                className="text-navy-400 hover:text-navy-700 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 space-y-4 text-xs text-navy-700">
              <div className="p-3.5 rounded-2xl bg-brand-50/60 border border-brand-100">
                <p className="font-bold text-navy-900 text-sm mb-1">
                  {selectedMatchForExplanation.donorName} matched with {selectedMatchForExplanation.receiverName}
                </p>
                <p className="text-navy-600 leading-relaxed">
                  The FoodRescue DAA engine identified this edge with a composite compatibility score of <strong>{selectedMatchForExplanation.compatibilityScore}%</strong> and allocated <strong>{selectedMatchForExplanation.allocatedQuantity} {selectedMatchForExplanation.unit}</strong>.
                </p>
              </div>

              <div className="space-y-2">
                <p className="font-bold uppercase tracking-wider text-[10px] text-navy-400">
                  Optimization Criteria Verified:
                </p>

                {selectedMatchForExplanation.explanation.reasons.map((reason, i) => (
                  <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-navy-50">
                    <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                    <span className="leading-snug">{reason}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-navy-50">
                  <span className="text-navy-400 text-[10px] uppercase font-bold block">Urgency Weight</span>
                  <span className="text-sm font-extrabold text-navy-900">{selectedMatchForExplanation.urgencyScore} / 100</span>
                </div>
                <div className="p-3 rounded-xl bg-navy-50">
                  <span className="text-navy-400 text-[10px] uppercase font-bold block">Fairness Score</span>
                  <span className="text-sm font-extrabold text-navy-900">{selectedMatchForExplanation.fairnessScore} / 100</span>
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setSelectedMatchForExplanation(null)}
                  className="px-5 py-2.5 rounded-xl bg-navy-900 text-white font-bold text-xs"
                >
                  Close Explanation
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
