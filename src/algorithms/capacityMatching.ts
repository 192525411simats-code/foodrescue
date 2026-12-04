import { Donation, FoodRequest, DonorReceiverMatch, Organization } from '../types';
import { calculateHaversineDistanceKm } from '../lib/utils';
import { HopcroftKarpMatcher, BipartiteGraphNode } from './hopcroftKarp';

export interface MatchingOptions {
  maxDistanceKm?: number;
  emergencyMode?: boolean;
  fairnessWeight?: number;
  urgencyWeight?: number;
  distanceWeight?: number;
}

export interface SmartMatchingResult {
  matches: DonorReceiverMatch[];
  unmatchedDonations: Donation[];
  unmatchedRequests: FoodRequest[];
  totalQuantityAllocated: number;
  averageCompatibilityScore: number;
  jainsFairnessIndex: number;
  executionTimeMs: number;
  hopcroftBaselineCount: number;
  capacityMatchesCount: number;
  algorithmTraces: {
    stage: string;
    description: string;
    timestamp: string;
  }[];
}

/**
 * Capacity-Aware Fair Matching Algorithm
 * Bridges Hopcroft-Karp maximum cardinality bipartite matching baseline with
 * multi-quantity capacity-constrained fair allocation.
 */
export function runCapacityAwareMatching(
  donations: Donation[],
  requests: FoodRequest[],
  organizations: Organization[],
  options: MatchingOptions = {}
): SmartMatchingResult {
  const startTime = performance.now();
  const traces: SmartMatchingResult['algorithmTraces'] = [];
  const maxDistanceKm = options.maxDistanceKm ?? 25;
  const emergencyMode = options.emergencyMode ?? false;

  traces.push({
    stage: '1. Initialization',
    description: `Loaded ${donations.length} donations and ${requests.length} receiver requests. Emergency mode: ${emergencyMode ? 'ON' : 'OFF'}.`,
    timestamp: new Date().toISOString()
  });

  // Filter available and safe donations
  const activeDonations = donations.filter(d => 
    d.status === 'Available' && 
    d.safetyVerified && 
    d.remainingQuantity > 0 &&
    new Date(d.safeConsumptionDeadline).getTime() > Date.now()
  );

  // Filter pending or partially matched requests
  const activeRequests = requests.filter(r => 
    (r.status === 'Pending' || r.status === 'Partially Matched') &&
    (r.requiredQuantity - r.allocatedQuantity) > 0
  );

  traces.push({
    stage: '2. Safety & Eligibility Screening',
    description: `${activeDonations.length} safe active donations and ${activeRequests.length} pending requests eligible for matching.`,
    timestamp: new Date().toISOString()
  });

  // Build Bipartite Graph for Hopcroft-Karp Baseline
  const uNodes: BipartiteGraphNode[] = activeDonations.map(d => ({
    id: d.id,
    name: `${d.donorName} (${d.foodName})`,
    type: 'donor',
    metadata: { quantity: d.remainingQuantity, category: d.category }
  }));

  const vNodes: BipartiteGraphNode[] = activeRequests.map(r => ({
    id: r.id,
    name: `${r.receiverName} (${r.foodCategory})`,
    type: 'receiver',
    metadata: { required: r.requiredQuantity - r.allocatedQuantity, urgency: r.urgencyLevel }
  }));

  const hopcroft = new HopcroftKarpMatcher(uNodes, vNodes);

  // Evaluate compatibility edges
  interface CandidateEdge {
    donor: Donation;
    request: FoodRequest;
    donorIndex: number;
    requestIndex: number;
    distanceKm: number;
    compatibilityScore: number;
    urgencyScore: number;
    fairnessScore: number;
    compositeScore: number;
    reasons: string[];
    isCompatible: boolean;
  }

  const candidateEdges: CandidateEdge[] = [];

  for (let i = 0; i < activeDonations.length; i++) {
    const d = activeDonations[i];
    for (let j = 0; j < activeRequests.length; j++) {
      const r = activeRequests[j];

      const dist = calculateHaversineDistanceKm(
        d.pickupLocation.lat,
        d.pickupLocation.lng,
        r.deliveryLocation.lat,
        r.deliveryLocation.lng
      );

      // Distance feasibility check
      if (dist > maxDistanceKm && !emergencyMode) {
        continue;
      }

      // Category matching
      const categoryMatch = (d.category === r.foodCategory);
      
      // Dietary check: if request requires vegetarian, donation must be vegetarian or vegan
      let dietaryMatch = true;
      if (r.dietaryRequirement === 'vegetarian' && d.dietaryType === 'non_vegetarian') {
        dietaryMatch = false;
      }

      // Storage feasibility
      const storageMatch = r.storageConditionAvailable.includes(d.storageRequirement);

      // Delivery time feasibility: time remaining must allow transit (assuming 30km/h avg speed)
      const hoursRemaining = (new Date(d.safeConsumptionDeadline).getTime() - Date.now()) / (1000 * 3600);
      const estTravelHours = (dist / 25) + 0.5; // travel time + 30 min buffer
      const timeFeasible = hoursRemaining >= estTravelHours;

      const reasons: string[] = [];
      if (categoryMatch) reasons.push(`Category match: ${d.category.replace('_', ' ')}.`);
      if (dietaryMatch) reasons.push(`Dietary requirement compatible (${d.dietaryType}).`);
      if (storageMatch) reasons.push(`Storage verified (${d.storageRequirement}).`);
      if (timeFeasible) reasons.push(`Safe delivery window met (${hoursRemaining.toFixed(1)}h remaining vs ${estTravelHours.toFixed(1)}h transit).`);
      reasons.push(`Geographical distance: ${dist.toFixed(1)} km.`);

      const isCompatible = categoryMatch && dietaryMatch && storageMatch && timeFeasible;

      // Scoring
      let urgencyScore = 30;
      if (r.urgencyLevel === 'Critical') urgencyScore = 100;
      else if (r.urgencyLevel === 'High') urgencyScore = 75;
      else if (r.urgencyLevel === 'Medium') urgencyScore = 50;

      // Distance score: 100 at 0km, down to 0 at maxDistance
      const distanceScore = Math.max(0, 100 - (dist / maxDistanceKm) * 80);

      // Fairness weighting: prior allocations of receiver
      const receiverOrg = organizations.find(o => o.id === r.receiverId);
      const priorAllocations = receiverOrg?.priorAllocationsCount ?? 0;
      const beneficiaries = r.beneficiaryCount || 50;
      // Receivers with more beneficiaries and fewer prior allocations get higher fairness score
      const fairnessScore = Math.min(100, (beneficiaries / (priorAllocations + 1)) * 5);

      const compositeScore = (urgencyScore * 0.4) + (distanceScore * 0.3) + (fairnessScore * 0.3);

      if (isCompatible) {
        hopcroft.addEdge(i, j, Math.round(compositeScore), {
          categoryMatch,
          dietaryMatch,
          storageCompatible: storageMatch,
          distanceKm: Number(dist.toFixed(1)),
          reasons
        });

        candidateEdges.push({
          donor: d,
          request: r,
          donorIndex: i,
          requestIndex: j,
          distanceKm: Number(dist.toFixed(1)),
          compatibilityScore: Math.round(compositeScore),
          urgencyScore,
          fairnessScore: Math.round(fairnessScore),
          compositeScore,
          reasons,
          isCompatible: true
        });
      }
    }
  }

  // Execute Hopcroft-Karp baseline
  const hopcroftResult = hopcroft.solve();
  traces.push({
    stage: '3. Hopcroft-Karp Baseline Execution',
    description: `Found ${hopcroftResult.totalMatches} maximum cardinality 1-to-1 matches in ${hopcroftResult.executionTimeMs} ms across ${hopcroftResult.augmentingPathRounds} augmenting path rounds.`,
    timestamp: new Date().toISOString()
  });

  // Step 4: Multi-Quantity Capacity Allocation
  // Sort candidate edges greedily by composite score (urgency + distance + fairness)
  candidateEdges.sort((a, b) => b.compositeScore - a.compositeScore);

  const finalMatches: DonorReceiverMatch[] = [];
  const donationRemaining = new Map<string, number>();
  activeDonations.forEach(d => donationRemaining.set(d.id, d.remainingQuantity));

  const requestUnmet = new Map<string, number>();
  activeRequests.forEach(r => requestUnmet.set(r.id, r.requiredQuantity - r.allocatedQuantity));

  let totalAllocated = 0;

  for (const edge of candidateEdges) {
    const avail = donationRemaining.get(edge.donor.id) || 0;
    const needed = requestUnmet.get(edge.request.id) || 0;

    if (avail > 0 && needed > 0) {
      // Allocate the minimum of available quantity and unmet need
      const alloc = Math.min(avail, needed);

      donationRemaining.set(edge.donor.id, avail - alloc);
      requestUnmet.set(edge.request.id, needed - alloc);
      totalAllocated += alloc;

      finalMatches.push({
        id: `match-${Date.now()}-${finalMatches.length + 1}`,
        donationId: edge.donor.id,
        requestId: edge.request.id,
        donorId: edge.donor.donorId,
        donorName: edge.donor.donorName,
        receiverId: edge.request.receiverId,
        receiverName: edge.request.receiverName,
        foodName: edge.donor.foodName,
        allocatedQuantity: alloc,
        unit: edge.donor.unit,
        urgencyScore: edge.urgencyScore,
        compatibilityScore: edge.compatibilityScore,
        fairnessScore: edge.fairnessScore,
        distanceKm: edge.distanceKm,
        status: 'Proposed',
        explanation: {
          categoryMatch: true,
          dietaryMatch: true,
          storageCompatible: true,
          timeFeasible: true,
          reasons: [
            ...edge.reasons,
            `Allocated ${alloc} ${edge.donor.unit} out of ${edge.donor.remainingQuantity} available to satisfy demand (${needed} remaining).`
          ]
        },
        pickupLocation: edge.donor.pickupLocation,
        deliveryLocation: edge.request.deliveryLocation,
        createdAt: new Date().toISOString()
      });
    }
  }

  // Calculate Jain's Fairness Index for the allocations
  // J = (sum x_i)^2 / (n * sum x_i^2)
  const allocationShares: number[] = [];
  activeRequests.forEach(r => {
    const unmet = requestUnmet.get(r.id) ?? r.requiredQuantity;
    const fulfilled = r.requiredQuantity - unmet;
    const share = r.requiredQuantity > 0 ? (fulfilled / r.requiredQuantity) : 0;
    allocationShares.push(share);
  });

  let jainsFairness = 1.0;
  if (allocationShares.length > 0) {
    const sum = allocationShares.reduce((a, b) => a + b, 0);
    const sumSq = allocationShares.reduce((a, b) => a + b * b, 0);
    const n = allocationShares.length;
    if (sumSq > 0) {
      jainsFairness = Number(((sum * sum) / (n * sumSq)).toFixed(3));
    }
  }

  const avgCompatibility = finalMatches.length > 0 
    ? Number((finalMatches.reduce((acc, m) => acc + m.compatibilityScore, 0) / finalMatches.length).toFixed(1))
    : 0;

  const endTime = performance.now();

  traces.push({
    stage: '4. Capacity Allocation & Fairness Optimization Completed',
    description: `Produced ${finalMatches.length} allocations redistributing ${totalAllocated} units with Jain's Fairness Index ${jainsFairness}.`,
    timestamp: new Date().toISOString()
  });

  const unmatchedDonations = activeDonations.filter(d => (donationRemaining.get(d.id) ?? 0) > 0);
  const unmatchedRequests = activeRequests.filter(r => (requestUnmet.get(r.id) ?? 0) > 0);

  return {
    matches: finalMatches,
    unmatchedDonations,
    unmatchedRequests,
    totalQuantityAllocated: totalAllocated,
    averageCompatibilityScore: avgCompatibility,
    jainsFairnessIndex: jainsFairness,
    executionTimeMs: Number((endTime - startTime).toFixed(3)),
    hopcroftBaselineCount: hopcroftResult.totalMatches,
    capacityMatchesCount: finalMatches.length,
    algorithmTraces: traces
  };
}
