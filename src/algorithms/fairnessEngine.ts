import { FoodRequest, Donation, DonorReceiverMatch, Organization } from '../types';

export interface FairnessAnalysisResult {
  jainsFairnessIndex: number; // 0.0 - 1.0 (1.0 is perfectly fair)
  giniCoefficient: number;    // 0.0 - 1.0 (0.0 is perfect equality)
  receiverFulfillments: {
    receiverId: string;
    receiverName: string;
    beneficiariesCount: number;
    demandRequested: number;
    quantityAllocated: number;
    satisfactionRate: number; // percentage
    priorAllocations: number;
    fairnessWeight: number;
  }[];
  isDistributionFair: boolean;
  fairnessSummary: string;
}

/**
 * Calculates Jain's Fairness Index across multiple receiver allocations
 * Formula: J(x_1, x_2, ..., x_n) = (sum(x_i))^2 / (n * sum(x_i^2))
 */
export function calculateJainsFairnessIndex(ratios: number[]): number {
  if (ratios.length === 0) return 1.0;
  const n = ratios.length;
  const sum = ratios.reduce((acc, val) => acc + val, 0);
  const sumSq = ratios.reduce((acc, val) => acc + val * val, 0);

  if (sumSq === 0) return 1.0;
  return Number(((sum * sum) / (n * sumSq)).toFixed(4));
}

/**
 * Calculates Gini Coefficient for inequality measurement
 */
export function calculateGiniCoefficient(values: number[]): number {
  if (values.length <= 1) return 0.0;
  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);

  if (sum === 0) return 0.0;

  let cumulativeDiff = 0;
  for (let i = 0; i < n; i++) {
    cumulativeDiff += (2 * (i + 1) - n - 1) * sorted[i];
  }

  return Number((cumulativeDiff / (n * sum)).toFixed(4));
}

/**
 * Evaluates fairness of food distribution
 */
export function evaluateDistributionFairness(
  requests: FoodRequest[],
  matches: DonorReceiverMatch[],
  organizations: Organization[]
): FairnessAnalysisResult {
  const fulfillmentMap = new Map<string, number>();

  matches.forEach(m => {
    const prev = fulfillmentMap.get(m.receiverId) || 0;
    fulfillmentMap.set(m.receiverId, prev + m.allocatedQuantity);
  });

  const fulfillments = requests.map(req => {
    const org = organizations.find(o => o.id === req.receiverId);
    const allocated = fulfillmentMap.get(req.receiverId) || 0;
    const satisfactionRate = req.requiredQuantity > 0 
      ? Number(Math.min(100, (allocated / req.requiredQuantity) * 100).toFixed(1))
      : 0;
    const prior = org?.priorAllocationsCount || 0;
    const fairnessWeight = Number(((req.beneficiaryCount || 50) / (prior + 1)).toFixed(2));

    return {
      receiverId: req.receiverId,
      receiverName: req.receiverName,
      beneficiariesCount: req.beneficiaryCount || 50,
      demandRequested: req.requiredQuantity,
      quantityAllocated: allocated,
      satisfactionRate,
      priorAllocations: prior,
      fairnessWeight
    };
  });

  const ratios = fulfillments.map(f => f.satisfactionRate / 100);
  const allocatedAmounts = fulfillments.map(f => f.quantityAllocated);

  const jainsIndex = calculateJainsFairnessIndex(ratios);
  const gini = calculateGiniCoefficient(allocatedAmounts);

  const isFair = jainsIndex >= 0.75;
  const fairnessSummary = isFair
    ? `Fair redistribution achieved with Jain's index of ${jainsIndex}. Allocations prevent single-receiver starvation.`
    : `Distribution skew detected (Jain's index: ${jainsIndex}). Re-balancing deficit weighting recommended.`;

  return {
    jainsFairnessIndex: jainsIndex,
    giniCoefficient: gini,
    receiverFulfillments: fulfillments,
    isDistributionFair: isFair,
    fairnessSummary
  };
}
