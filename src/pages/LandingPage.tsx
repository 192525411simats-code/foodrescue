import React, { useEffect, useState } from 'react';
import { 
  HeartHandshake, 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  Leaf, 
  Clock, 
  MapPin, 
  Sparkles, 
  Building2, 
  Users, 
  CheckCircle2, 
  TrendingUp, 
  Globe2 
} from 'lucide-react';
import { store } from '../lib/store';
import { api } from '../lib/api';

interface LandingPageProps {
  setCurrentTab: (tab: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ setCurrentTab }) => {
  const [metrics, setMetrics] = useState({
    totalQuantityDonated: 0,
    completedDeliveries: 0,
    verifiedOrganizations: 0,
  });

  useEffect(() => {
    api.publicAnalytics()
      .then(summary => setMetrics({
        totalQuantityDonated: Number(summary.total_quantity_donated || 0),
        completedDeliveries: Number(summary.completed_deliveries || 0),
        verifiedOrganizations: Number(summary.verified_ngos || 0),
      }))
      .catch(() => setMetrics({ totalQuantityDonated: 0, completedDeliveries: 0, verifiedOrganizations: 0 }));
  }, []);

  return (
    <div className="space-y-16 py-6 pb-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-50/60 via-white to-navy-50/40 rounded-3xl p-8 sm:p-14 border border-brand-100/80 shadow-soft-lg">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100 text-brand-800 text-xs font-bold border border-brand-200 shadow-sm animate-pulse">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Intelligent Algorithmic Food Redistribution Framework</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-navy-950 tracking-tight leading-[1.1]">
            Save Food. <span className="text-brand-600">Share Hope.</span> Fight Hunger.
          </h1>

          <p className="text-base sm:text-lg text-navy-600 leading-relaxed font-normal">
            An intelligent food redistribution platform connecting surplus food with communities in need through smart matching, fair allocation, and optimized delivery.
          </p>

          {/* Main CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
            <button
              onClick={() => setCurrentTab('login')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-lg shadow-brand-600/30 hover:shadow-brand-600/40 transition-all flex items-center justify-center gap-2 group"
            >
              <span>Donate Surplus Food</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={() => setCurrentTab('login')}
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-navy-50 text-navy-900 font-bold text-sm border border-navy-200 shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2"
            >
              <span>Request Food Assistance</span>
              <Users className="w-4 h-4 text-brand-600" />
            </button>

            <button
              onClick={() => setCurrentTab('matching')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-950 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2"
            >
              <Cpu className="w-4 h-4 text-brand-400" />
              <span>Launch DAA Matching</span>
            </button>
          </div>

          {/* Verified safety callout */}
          <div className="flex items-center justify-center gap-6 pt-4 text-xs font-medium text-navy-500">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              FSSAI & NGO Safety Verified
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-brand-600" />
              Sub-hour Expiry Monitoring
            </span>
            <span className="flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-emerald-600" />
              100% Zero-Waste Goal
            </span>
          </div>

        </div>
      </section>

      {/* Live System Impact Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-navy-950">{metrics.totalQuantityDonated}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-navy-400 mt-1">Meals Donated</p>
          <p className="text-[11px] text-emerald-600 font-medium mt-1">Across verified donors</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-brand-600">{metrics.completedDeliveries}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-navy-400 mt-1">Completed Deliveries</p>
          <p className="text-[11px] text-navy-500 font-medium mt-1">Recorded delivered donations</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-navy-950">{metrics.verifiedOrganizations}</p>
          <p className="text-xs font-bold uppercase tracking-wider text-navy-400 mt-1">Verified NGOs</p>
          <p className="text-[11px] text-navy-500 font-medium mt-1">Administrator-verified partners</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft text-center">
          <p className="text-3xl sm:text-4xl font-extrabold text-emerald-600">Verified</p>
          <p className="text-xs font-bold uppercase tracking-wider text-navy-400 mt-1">Safety Workflow</p>
          <p className="text-[11px] text-emerald-700 font-medium mt-1">Automated checks + human verification</p>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="text-xs font-bold uppercase tracking-wider text-brand-600 mb-2">Algorithmic Workflow</h2>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-navy-950">How FoodRescue Works</h3>
          <p className="text-xs sm:text-sm text-navy-600 mt-2">
            Combining Design and Analysis of Algorithms (DAA) concepts to ensure safe, fair, and optimal food redistribution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft relative group hover:border-brand-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 font-black text-sm flex items-center justify-center mb-4 border border-brand-200">
              01
            </div>
            <h4 className="font-bold text-base text-navy-950 mb-2">Donation Listing</h4>
            <p className="text-xs text-navy-600 leading-relaxed">
              Restaurants and caterers upload surplus meal quantities with safe-consumption deadlines and storage conditions.
            </p>
            <div className="mt-4 pt-3 border-t border-navy-50 text-[11px] font-semibold text-brand-700">
              Greedy Urgency Scoring
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft relative group hover:border-brand-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 font-black text-sm flex items-center justify-center mb-4 border border-blue-200">
              02
            </div>
            <h4 className="font-bold text-base text-navy-950 mb-2">Receiver Matching</h4>
            <p className="text-xs text-navy-600 leading-relaxed">
              Orphanages and shelters post dietary demands. The platform builds a bipartite graph linking donors to compatible receivers.
            </p>
            <div className="mt-4 pt-3 border-t border-navy-50 text-[11px] font-semibold text-blue-700">
              Hopcroft–Karp Algorithm
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft relative group hover:border-brand-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 font-black text-sm flex items-center justify-center mb-4 border border-amber-200">
              03
            </div>
            <h4 className="font-bold text-base text-navy-950 mb-2">Fair Capacity Packing</h4>
            <p className="text-xs text-navy-600 leading-relaxed">
              0/1 Knapsack dynamic programming packs vehicle capacities and prevents any single organization from monopolizing rations.
            </p>
            <div className="mt-4 pt-3 border-t border-navy-50 text-[11px] font-semibold text-amber-700">
              0/1 Knapsack Dynamic Prog.
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft relative group hover:border-brand-300 transition-all">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 font-black text-sm flex items-center justify-center mb-4 border border-purple-200">
              04
            </div>
            <h4 className="font-bold text-base text-navy-950 mb-2">Shortest Route Dispatch</h4>
            <p className="text-xs text-navy-600 leading-relaxed">
              Delivery partners are assigned the shortest road network corridor to transport warm meals before the safety deadline.
            </p>
            <div className="mt-4 pt-3 border-t border-navy-50 text-[11px] font-semibold text-purple-700">
              Dijkstra Shortest Path
            </div>
          </div>
        </div>
      </section>

      {/* Sustainable Development Goals Alignment */}
      <section className="bg-navy-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold border border-emerald-500/30">
            <Leaf className="w-3.5 h-3.5" />
            <span>United Nations Sustainable Development Goals</span>
          </div>

          <h3 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Engineered for Global Impact
          </h3>

          <p className="text-navy-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
            Food wastage contributes nearly 8–10% of global greenhouse emissions while hundreds of millions face food insecurity. FoodRescue operates directly at this critical intersection.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
            <div className="bg-navy-900/80 p-4 rounded-xl border border-navy-800">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-red-600 text-white mb-2">SDG 2</span>
              <h5 className="font-bold text-sm text-white">Zero Hunger</h5>
              <p className="text-xs text-navy-400 mt-1">Directly delivers nourishing meals to orphanages and homeless shelters.</p>
            </div>

            <div className="bg-navy-900/80 p-4 rounded-xl border border-navy-800">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-amber-600 text-white mb-2">SDG 12</span>
              <h5 className="font-bold text-sm text-white">Responsible Consumption</h5>
              <p className="text-xs text-navy-400 mt-1">Diverts commercial edible surplus away from municipal landfills.</p>
            </div>

            <div className="bg-navy-900/80 p-4 rounded-xl border border-navy-800">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-orange-600 text-white mb-2">SDG 11</span>
              <h5 className="font-bold text-sm text-white">Sustainable Cities</h5>
              <p className="text-xs text-navy-400 mt-1">Builds resilient, hyper-local urban food recovery corridors.</p>
            </div>

            <div className="bg-navy-900/80 p-4 rounded-xl border border-navy-800">
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black bg-blue-600 text-white mb-2">SDG 17</span>
              <h5 className="font-bold text-sm text-white">Partnerships for Goals</h5>
              <p className="text-xs text-navy-400 mt-1">Coordinates hospitality donors, civic agencies, and NGOs.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="pt-8 border-t border-navy-200 text-xs text-navy-500 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span className="font-bold text-navy-900">FoodRescue Platform</span> – Algorithmic Food Redistribution System.
        </div>
        <div className="flex items-center gap-4">
          <button onClick={() => setCurrentTab('algorithms')} className="hover:text-brand-600">DAA Architecture</button>
          <button onClick={() => setCurrentTab('benchmark')} className="hover:text-brand-600">Benchmark Lab</button>
          <button onClick={() => setCurrentTab('settings')} className="hover:text-brand-600">Profile &amp; Settings</button>
        </div>
      </footer>

    </div>
  );
};
