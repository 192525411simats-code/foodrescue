import React, { useState } from 'react';
import { 
  Cpu, 
  Clock, 
  GitBranch, 
  Layers, 
  Navigation, 
  Play, 
  CheckCircle2, 
  Info,
  Code,
  Table
} from 'lucide-react';
import { store } from '../lib/store';
import { prioritizeDonationsGreedy } from '../algorithms/greedyPrioritization';
import { HopcroftKarpMatcher, BipartiteGraphNode } from '../algorithms/hopcroftKarp';
import { solve01Knapsack } from '../algorithms/knapsackOptimization';
import { RoadNetworkGraph, findShortestDeliveryRoute } from '../algorithms/dijkstraRouting';

export const AlgorithmAnalysisPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'greedy' | 'hopcroft' | 'knapsack' | 'dijkstra'>('greedy');

  const donations = store.getDonations();
  const requests = store.getRequests();

  // 1. GREEDY EXECUTION TRACE
  const greedyResult = prioritizeDonationsGreedy(donations);

  // 2. HOPCROFT-KARP EXECUTION TRACE
  const uNodes: BipartiteGraphNode[] = donations.map(d => ({ id: d.id, name: `${d.donorName} (${d.foodName})`, type: 'donor' }));
  const vNodes: BipartiteGraphNode[] = requests.map(r => ({ id: r.id, name: `${r.receiverName} (${r.foodCategory})`, type: 'receiver' }));
  const matcher = new HopcroftKarpMatcher(uNodes, vNodes);
  donations.forEach((d, i) => {
    requests.forEach((r, j) => {
      if (d.category === r.foodCategory) {
        matcher.addEdge(i, j, 85, {
          categoryMatch: true,
          dietaryMatch: true,
          storageCompatible: true,
          distanceKm: 6.2,
          reasons: ['Category match']
        });
      }
    });
  });
  const hopcroftResult = matcher.solve();

  // 3. KNAPSACK EXECUTION TRACE
  const [knapsackCapacity, setKnapsackCapacity] = useState<number>(180);
  const knapsackResult = solve01Knapsack(donations, knapsackCapacity);

  // 4. DIJKSTRA EXECUTION TRACE
  const [startHub, setStartHub] = useState('T_NAGAR_HUB');
  const [endHub, setEndHub] = useState('TAMBARAM_HUB');
  const roadGraph = store.getRoadGraph();
  const dijkstraResult = findShortestDeliveryRoute(roadGraph, startHub, endHub);

  return (
    <div className="space-y-8">
      
      {/* Header */}
      <div className="pb-4 border-b border-navy-100">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-brand-50 text-brand-600">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-950 tracking-tight">
              Design & Analysis of Algorithms (DAA) Laboratory
            </h1>
            <p className="text-xs sm:text-sm text-navy-600 mt-0.5">
              Rigorous mathematical formulations, pseudocode, asymptotic complexities, and live execution traces.
            </p>
          </div>
        </div>
      </div>

      {/* Algorithm Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-navy-200 overflow-x-auto pb-1 text-xs font-bold">
        <button
          onClick={() => setActiveTab('greedy')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'greedy' 
              ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30' 
              : 'text-navy-600 hover:bg-navy-100'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Algorithm 1: Greedy Urgency Prioritization</span>
        </button>

        <button
          onClick={() => setActiveTab('hopcroft')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'hopcroft' 
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30' 
              : 'text-navy-600 hover:bg-navy-100'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span>Algorithm 2: Hopcroft–Karp Bipartite Matching</span>
        </button>

        <button
          onClick={() => setActiveTab('knapsack')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'knapsack' 
              ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/30' 
              : 'text-navy-600 hover:bg-navy-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Algorithm 3: 0/1 Knapsack DP Allocation</span>
        </button>

        <button
          onClick={() => setActiveTab('dijkstra')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all shrink-0 ${
            activeTab === 'dijkstra' 
              ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/30' 
              : 'text-navy-600 hover:bg-navy-100'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>Algorithm 4: Dijkstra Shortest Path</span>
        </button>
      </div>

      {/* TAB 1: GREEDY URGENCY PRIORITIZATION */}
      {activeTab === 'greedy' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-navy-950">Algorithm 1: Greedy Urgency Prioritization</h3>
                <p className="text-xs text-navy-500 mt-0.5">
                  Filters unsafe and expired food, evaluates composite decay urgency, and orders donations for optimal collection sequence.
                </p>
              </div>
              <span className="font-mono text-xs font-bold bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
                Time: O(n log n) | Space: O(n)
              </span>
            </div>

            {/* Pseudocode Box */}
            <div className="bg-navy-950 text-navy-100 p-4 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-navy-800">
              <p className="text-emerald-400 font-bold mb-1">// Algorithm: GreedyDonationPrioritization(D, currentTime)</p>
              <p>Input: List of donations D, Current timestamp T</p>
              <p>Output: Sorted list of eligible urgent donations D_sorted</p>
              <p className="mt-1">1. D_active ← ∅</p>
              <p>2. for each donation d ∈ D do:</p>
              <p>3.    if (d.deadline &lt;= T or not d.safetyVerified) then: continue // Safety filter</p>
              <p>4.    hoursRemaining ← (d.deadline - T) in hours</p>
              <p>5.    urgencyScore ← w_t * f_time(hoursRemaining) + w_q * log(d.quantity) + w_c * catScore</p>
              <p>6.    D_active.append((d, urgencyScore))</p>
              <p>7. D_sorted ← Sort D_active descending by urgencyScore using MergeSort // O(n log n)</p>
              <p>8. return D_sorted</p>
            </div>

            {/* Live Execution Results Table */}
            <div className="space-y-2 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-navy-500">Live Scored Ranking Trace:</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-navy-700">
                  <thead className="bg-navy-50 text-navy-500 uppercase font-bold text-[10px] tracking-wider border-y border-navy-100">
                    <tr>
                      <th className="py-2.5 px-3">Rank</th>
                      <th className="py-2.5 px-3">Food & Donor</th>
                      <th className="py-2.5 px-3">Hours Remaining</th>
                      <th className="py-2.5 px-3">Time Urgency (50)</th>
                      <th className="py-2.5 px-3">Quantity Score (25)</th>
                      <th className="py-2.5 px-3">Category Score (15)</th>
                      <th className="py-2.5 px-3">Composite Score</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-50">
                    {greedyResult.scoreBreakdowns.map(row => (
                      <tr key={row.donationId} className="hover:bg-navy-50/50">
                        <td className="py-2.5 px-3 font-bold text-navy-950">
                          {row.urgencyRank > 0 ? `#${row.urgencyRank}` : '-'}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-navy-900">
                          {row.foodName} <span className="text-[11px] text-navy-500 font-normal">({row.donorName})</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono">
                          <span className={row.hoursRemaining < 4 ? 'text-red-600 font-bold' : 'text-navy-700'}>
                            {row.hoursRemaining}h
                          </span>
                        </td>
                        <td className="py-2.5 px-3">{row.timeUrgencyFactor} pts</td>
                        <td className="py-2.5 px-3">{row.quantityFactor} pts</td>
                        <td className="py-2.5 px-3">{row.categoryFactor} pts</td>
                        <td className="py-2.5 px-3">
                          <span className="font-extrabold text-brand-600 bg-brand-50 px-2 py-0.5 rounded">
                            {row.compositeUrgencyScore} / 100
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            row.isEligibleForMatching ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {row.isEligibleForMatching ? 'Eligible' : 'Excluded (Unsafe)'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: HOPCROFT-KARP BIPARTITE MATCHING */}
      {activeTab === 'hopcroft' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-lg text-navy-950">Algorithm 2: Hopcroft–Karp Maximum Bipartite Matching</h3>
                <p className="text-xs text-navy-500 mt-0.5">
                  Builds alternating level graphs via BFS and extracts vertex-disjoint augmenting paths via DFS.
                </p>
              </div>
              <span className="font-mono text-xs font-bold bg-blue-50 text-blue-800 px-3 py-1 rounded-full border border-blue-200">
                Time: O(|E| * sqrt(|V|)) | Space: O(|V|)
              </span>
            </div>

            {/* Pseudocode Box */}
            <div className="bg-navy-950 text-navy-100 p-4 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-navy-800">
              <p className="text-blue-400 font-bold mb-1">// Algorithm: Hopcroft-Karp(U, V, E)</p>
              <p>Initialize pairU[u] ← -1 for each u ∈ U; pairV[v] ← -1 for each v ∈ V</p>
              <p>matchingCount ← 0</p>
              <p>while BFS(U, V, E, pairU, pairV, dist) do: // Find shortest augmenting paths length</p>
              <p>    for each free vertex u ∈ U do:</p>
              <p>        if DFS(u, dist, pairU, pairV) then: // Augment along vertex-disjoint path</p>
              <p>            matchingCount ← matchingCount + 1</p>
              <p>return pairU, matchingCount</p>
            </div>

            {/* Execution Metrics */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-blue-50/50 rounded-xl border border-blue-100 text-xs text-navy-800">
              <div>
                <span className="text-blue-800 font-bold block uppercase text-[10px]">Maximum Matches</span>
                <span className="text-xl font-black text-navy-950">{hopcroftResult.totalMatches} Pairs</span>
              </div>
              <div>
                <span className="text-blue-800 font-bold block uppercase text-[10px]">Augmenting Rounds</span>
                <span className="text-xl font-black text-navy-950">{hopcroftResult.augmentingPathRounds} BFS Rounds</span>
              </div>
              <div>
                <span className="text-blue-800 font-bold block uppercase text-[10px]">Execution Latency</span>
                <span className="text-xl font-black text-navy-950">{hopcroftResult.executionTimeMs} ms</span>
              </div>
            </div>

            {/* Resulting Matches Table */}
            <div className="space-y-2 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-navy-500">Augmented Bipartite Matches:</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-navy-700">
                  <thead className="bg-navy-50 text-navy-500 uppercase font-bold text-[10px] tracking-wider border-y border-navy-100">
                    <tr>
                      <th className="py-2.5 px-3">Donor Vertex (U)</th>
                      <th className="py-2.5 px-3">Receiver Vertex (V)</th>
                      <th className="py-2.5 px-3">Edge Compatibility Score</th>
                      <th className="py-2.5 px-3">Transit Distance</th>
                      <th className="py-2.5 px-3 text-right">Matching Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-50">
                    {hopcroftResult.matches.map((m, idx) => (
                      <tr key={idx} className="hover:bg-navy-50/50">
                        <td className="py-2.5 px-3 font-bold text-navy-950">{m.donorNode.name}</td>
                        <td className="py-2.5 px-3 font-semibold text-blue-900">{m.receiverNode.name}</td>
                        <td className="py-2.5 px-3 font-extrabold text-brand-600">{m.compatibilityScore}%</td>
                        <td className="py-2.5 px-3">{m.edgeDetails.distanceKm} km</td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                            Hopcroft-Karp Matched
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 3: 0/1 KNAPSACK DYNAMIC PROGRAMMING */}
      {activeTab === 'knapsack' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-lg text-navy-950">Algorithm 3: 0/1 Knapsack Dynamic Programming</h3>
                <p className="text-xs text-navy-500 mt-0.5">
                  Optimizes non-splittable donation bundles to maximize beneficiary value within delivery vehicle or shelter capacity W.
                </p>
              </div>
              <span className="font-mono text-xs font-bold bg-amber-50 text-amber-800 px-3 py-1 rounded-full border border-amber-200">
                Time: O(n * W) | Space: O(n * W)
              </span>
            </div>

            {/* Interactive Capacity Slider */}
            <div className="p-4 bg-amber-50/60 rounded-xl border border-amber-100 flex items-center justify-between gap-4 text-xs">
              <div>
                <label className="font-bold text-navy-900 block">Vehicle Transport Capacity (W):</label>
                <span className="text-navy-500 text-[11px]">Adjust max weight constraint to re-run dynamic programming table</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="50"
                  max="400"
                  step="10"
                  value={knapsackCapacity}
                  onChange={(e) => setKnapsackCapacity(Number(e.target.value))}
                  className="w-36 sm:w-48 accent-amber-600"
                />
                <span className="font-mono font-black text-sm text-navy-950 px-2.5 py-1 bg-white rounded-lg border border-amber-200">
                  {knapsackCapacity} units
                </span>
              </div>
            </div>

            {/* Dynamic Programming Recurrence Formulation */}
            <div className="bg-navy-950 text-navy-100 p-4 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-navy-800">
              <p className="text-amber-400 font-bold mb-1">// Recurrence Relation:</p>
              <p>dp[i][w] = dp[i-1][w]                                    if weight[i] &gt; w</p>
              <p>dp[i][w] = max(dp[i-1][w], dp[i-1][w - weight[i]] + value[i])  if weight[i] &lt;= w</p>
              <p className="mt-2 text-navy-400">// Backtracking Selected Subset:</p>
              <p>Optimal Total Value: {knapsackResult.totalValueObtained} | Packed: {knapsackResult.totalWeightAllocated} / {knapsackCapacity} ({knapsackResult.remainingCapacity} units free capacity)</p>
            </div>

            {/* Selected vs Unselected Items */}
            <div className="space-y-2 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-navy-500">Backtracked Bundle Selection:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-xs">
                  <p className="font-bold text-emerald-900 mb-2">✅ Selected Donation Bundles ({knapsackResult.selectedItems.length}):</p>
                  <ul className="space-y-1.5 text-navy-700">
                    {knapsackResult.selectedItems.map(it => (
                      <li key={it.id} className="flex justify-between font-medium">
                        <span>• {it.name} ({it.donorName})</span>
                        <span className="font-bold text-emerald-800">{it.weight} units (Val: {it.value})</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-navy-50 rounded-xl border border-navy-200 text-xs">
                  <p className="font-bold text-navy-700 mb-2">⏭️ Excluded Bundles ({knapsackResult.unselectedItems.length}):</p>
                  <ul className="space-y-1.5 text-navy-500">
                    {knapsackResult.unselectedItems.map(it => (
                      <li key={it.id} className="flex justify-between">
                        <span>• {it.name}</span>
                        <span>{it.weight} units</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* TAB 4: DIJKSTRA SHORTEST PATH */}
      {activeTab === 'dijkstra' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-navy-100 shadow-soft space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-lg text-navy-950">Algorithm 4: Dijkstra's Shortest Path Routing</h3>
                <p className="text-xs text-navy-500 mt-0.5">
                  Priority-queue accelerated shortest path calculation over the Chennai arterial road network.
                </p>
              </div>
              <span className="font-mono text-xs font-bold bg-purple-50 text-purple-800 px-3 py-1 rounded-full border border-purple-200">
                Time: O((|V| + |E|) * log |V|) | Space: O(|V|)
              </span>
            </div>

            {/* Hub Selector Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-purple-50/50 rounded-xl border border-purple-100 text-xs">
              <div>
                <label className="font-bold text-navy-900 block mb-1">Origin Node (Food Donor Hub):</label>
                <select
                  value={startHub}
                  onChange={(e) => setStartHub(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-purple-200 bg-white font-semibold text-navy-800"
                >
                  <option value="T_NAGAR_HUB">T. Nagar (Panagal Park)</option>
                  <option value="ADYAR_HUB">Adyar (Madhya Kailash)</option>
                  <option value="VELACHERY_HUB">Velachery Bypass Junction</option>
                  <option value="ANNA_NAGAR_HUB">Anna Nagar (Roundtana)</option>
                  <option value="MYLAPORE_HUB">Mylapore (Luz Corner)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-navy-900 block mb-1">Destination Node (Receiver Shelter Hub):</label>
                <select
                  value={endHub}
                  onChange={(e) => setEndHub(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-purple-200 bg-white font-semibold text-navy-800"
                >
                  <option value="TAMBARAM_HUB">Tambaram Junction</option>
                  <option value="GUINDY_HUB">Guindy (Kathipara Junction)</option>
                  <option value="KOYAMBEDU_HUB">Koyambedu (CMBT Junction)</option>
                  <option value="ALANDUR_HUB">Alandur Asarkhana</option>
                  <option value="NUNGAMBAKKAM_HUB">Nungambakkam High Road</option>
                </select>
              </div>
            </div>

            {/* Computed Shortest Route Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-navy-950 text-white rounded-xl text-xs">
              <div>
                <span className="text-purple-400 block font-bold uppercase text-[10px]">Shortest Road Distance</span>
                <span className="text-xl font-black">{dijkstraResult.route.totalDistanceKm} km</span>
              </div>
              <div>
                <span className="text-purple-400 block font-bold uppercase text-[10px]">Est. Travel Duration</span>
                <span className="text-xl font-black">{dijkstraResult.route.estimatedMinutes} mins</span>
              </div>
              <div>
                <span className="text-purple-400 block font-bold uppercase text-[10px]">Graph Relaxations</span>
                <span className="text-xl font-black">{dijkstraResult.totalRelaxationSteps} steps</span>
              </div>
              <div>
                <span className="text-purple-400 block font-bold uppercase text-[10px]">Solver Runtime</span>
                <span className="text-xl font-black">{dijkstraResult.executionTimeMs} ms</span>
              </div>
            </div>

            {/* Waypoints Sequence */}
            <div className="space-y-2 pt-2">
              <h4 className="font-bold text-xs uppercase tracking-wider text-navy-500">Reconstructed Route Waypoints:</h4>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {dijkstraResult.route.waypoints.map((wp, idx) => (
                  <React.Fragment key={wp.nodeId}>
                    <div className="px-3 py-1.5 rounded-lg bg-navy-100 font-bold text-navy-900 border border-navy-200">
                      {wp.name}
                    </div>
                    {idx < dijkstraResult.route.waypoints.length - 1 && (
                      <span className="text-brand-600 font-black">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
