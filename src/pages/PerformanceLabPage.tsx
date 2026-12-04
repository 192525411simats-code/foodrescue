import React, { useState } from 'react';
import { 
  FlaskConical, 
  BarChart2, 
  Clock, 
  Cpu, 
  Play, 
  CheckCircle2, 
  TrendingUp, 
  Layers,
  Database
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { runDaBenchmark, DatasetBenchmarkSummary } from '../algorithms/benchmarkLab';

export const PerformanceLabPage: React.FC = () => {
  const [selectedSize, setSelectedSize] = useState<number>(100);
  const [isRunning, setIsRunning] = useState(false);
  const [benchmarkResult, setBenchmarkResult] = useState<DatasetBenchmarkSummary>(() => runDaBenchmark(100));

  const handleRunBenchmark = (size: number) => {
    setSelectedSize(size);
    setIsRunning(true);
    setTimeout(() => {
      const res = runDaBenchmark(size);
      setBenchmarkResult(res);
      setIsRunning(false);
    }, 300);
  };

  // Recharts Data for Execution Time Comparison (ms)
  const timeComparisonData = [
    {
      name: 'Greedy Urgency',
      Proposed: benchmarkResult.greedy.proposed.timeMs,
      Baseline: benchmarkResult.greedy.baseline.timeMs,
    },
    {
      name: 'Hopcroft-Karp Matching',
      Proposed: benchmarkResult.matching.hopcroftKarp.timeMs,
      Baseline: benchmarkResult.matching.greedyBaseline.timeMs,
    },
    {
      name: 'Knapsack DP Allocation',
      Proposed: benchmarkResult.allocation.knapsackDp.timeMs,
      Baseline: benchmarkResult.allocation.greedyHeuristic.timeMs,
    },
    {
      name: 'Dijkstra Routing',
      Proposed: benchmarkResult.routing.dijkstra.timeMs,
      Baseline: benchmarkResult.routing.directEuclidean.timeMs,
    }
  ];

  // Recharts Data for Memory Consumption (KB)
  const memoryComparisonData = [
    {
      name: 'Greedy Sort',
      MemoryKB: benchmarkResult.greedy.proposed.memoryKb,
    },
    {
      name: 'Hopcroft-Karp Graph',
      MemoryKB: benchmarkResult.matching.hopcroftKarp.memoryKb,
    },
    {
      name: 'Knapsack DP Matrix',
      MemoryKB: benchmarkResult.allocation.knapsackDp.memoryKb,
    }
  ];

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="pb-4 border-b border-navy-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <FlaskConical className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
                DAA Research & Performance Comparison Lab
              </h1>
              <p className="text-xs sm:text-sm text-navy-600 mt-0.5">
                Empirical runtime analysis, memory bounds, and algorithmic optimality benchmarks against standard baselines.
              </p>
            </div>
          </div>
        </div>

        {/* Dataset Size Selector Pills */}
        <div className="flex items-center gap-2 bg-navy-100/80 p-1 rounded-xl text-xs font-bold text-navy-700">
          <span className="px-2 text-navy-500 font-semibold text-[11px]">Dataset Size:</span>
          {[50, 100, 500, 1000].map(size => (
            <button
              key={size}
              onClick={() => handleRunBenchmark(size)}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedSize === size
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'hover:bg-white text-navy-700'
              }`}
            >
              {size} Items
            </button>
          ))}
        </div>
      </div>

      {/* Main Benchmark Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-navy-100 shadow-soft">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Hopcroft–Karp Match Yield</p>
          <h3 className="text-2xl font-black text-navy-950 mt-1">
            {benchmarkResult.matching.hopcroftKarp.matchCount} Matches
          </h3>
          <p className="text-xs text-blue-600 font-semibold mt-1">
            vs {benchmarkResult.matching.greedyBaseline.matchCount} in baseline
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-navy-100 shadow-soft">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Knapsack Packed Value</p>
          <h3 className="text-2xl font-black text-amber-600 mt-1">
            {benchmarkResult.allocation.knapsackDp.totalValue} Score
          </h3>
          <p className="text-xs text-navy-500 font-semibold mt-1">
            Optimality: {benchmarkResult.allocation.knapsackDp.optimality}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-navy-100 shadow-soft">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Dijkstra Shortest Route</p>
          <h3 className="text-2xl font-black text-purple-600 mt-1">
            {benchmarkResult.routing.dijkstra.avgDistanceKm} km
          </h3>
          <p className="text-xs text-navy-500 font-semibold mt-1">
            Accurate road graph route
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-navy-100 shadow-soft">
          <p className="text-[10px] font-bold uppercase tracking-wider text-navy-400">Direct Distance Baseline</p>
          <h3 className="text-2xl font-black text-navy-400 mt-1">
            {benchmarkResult.routing.directEuclidean.avgDistanceKm} km
          </h3>
          <p className="text-xs text-red-500 font-semibold mt-1">
            Non-routable Euclidean
          </p>
        </div>
      </div>

      {/* Comparison Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Execution Time Chart */}
        <div className="lg:col-span-8 bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-navy-950">
                Algorithm Execution Latency (ms) – {selectedSize} Dataset
              </h3>
              <p className="text-xs text-navy-500 mt-0.5">Proposed Advanced DAA Algorithm vs Baseline Implementation</p>
            </div>
            <span className="text-xs font-mono font-bold text-purple-600 bg-purple-50 px-2.5 py-1 rounded-full border border-purple-200">
              Benchmark N = {selectedSize}
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeComparisonData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit=" ms" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="Proposed" fill="#059669" name="Proposed DAA Algorithm" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Baseline" fill="#94a3b8" name="Naive / Baseline" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Memory Footprint Chart */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
          <div>
            <h3 className="font-extrabold text-base text-navy-950">Memory Usage (KB)</h3>
            <p className="text-xs text-navy-500 mt-0.5">Auxiliary state structures</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memoryComparisonData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} unit=" KB" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="MemoryKB" fill="#7c3aed" name="Memory (KB)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Comprehensive Theoretical Complexity Reference Table */}
      <div className="bg-white rounded-2xl border border-navy-100 shadow-soft p-6 space-y-4">
        <h3 className="font-extrabold text-base text-navy-950">Theoretical vs Empirical Complexity Audit</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-navy-700">
            <thead className="bg-navy-50 text-navy-500 uppercase font-bold text-[10px] tracking-wider border-y border-navy-100">
              <tr>
                <th className="py-3 px-4">Algorithm Module</th>
                <th className="py-3 px-4">Proposed Approach</th>
                <th className="py-3 px-4">Theoretical Worst-Case</th>
                <th className="py-3 px-4">Observed Latency (N={selectedSize})</th>
                <th className="py-3 px-4">Optimality Guarantee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-50">
              <tr className="hover:bg-navy-50/50">
                <td className="py-3 px-4 font-bold text-navy-950">Urgency Prioritization</td>
                <td className="py-3 px-4">Greedy Time-Decay Scoring</td>
                <td className="py-3 px-4 font-mono font-semibold text-emerald-700">O(n log n)</td>
                <td className="py-3 px-4 font-mono">{benchmarkResult.greedy.proposed.timeMs} ms</td>
                <td className="py-3 px-4">Exact Greedy Priority Order</td>
              </tr>
              <tr className="hover:bg-navy-50/50">
                <td className="py-3 px-4 font-bold text-navy-950">Donor-Receiver Matching</td>
                <td className="py-3 px-4">Hopcroft–Karp Bipartite Matching</td>
                <td className="py-3 px-4 font-mono font-semibold text-blue-700">O(|E| * √|V|)</td>
                <td className="py-3 px-4 font-mono">{benchmarkResult.matching.hopcroftKarp.timeMs} ms</td>
                <td className="py-3 px-4">Maximum Cardinality Matching</td>
              </tr>
              <tr className="hover:bg-navy-50/50">
                <td className="py-3 px-4 font-bold text-navy-950">Capacity Packing</td>
                <td className="py-3 px-4">0/1 Knapsack Dynamic Programming</td>
                <td className="py-3 px-4 font-mono font-semibold text-amber-700">O(n * W) pseudo-poly</td>
                <td className="py-3 px-4 font-mono">{benchmarkResult.allocation.knapsackDp.timeMs} ms</td>
                <td className="py-3 px-4">Guaranteed Optimal Subset</td>
              </tr>
              <tr className="hover:bg-navy-50/50">
                <td className="py-3 px-4 font-bold text-navy-950">Route Optimization</td>
                <td className="py-3 px-4">Dijkstra with Min-Priority Queue</td>
                <td className="py-3 px-4 font-mono font-semibold text-purple-700">O((|V| + |E|) log |V|)</td>
                <td className="py-3 px-4 font-mono">{benchmarkResult.routing.dijkstra.timeMs} ms</td>
                <td className="py-3 px-4">Shortest Path on Weighted Graph</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
