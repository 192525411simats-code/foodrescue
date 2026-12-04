import { Donation } from '../types';

export interface KnapsackItem {
  id: string;
  name: string;
  donorName: string;
  weight: number; // Food quantity / volume in kg or meals
  value: number;  // Urgency score * nutritional/beneficiary priority
  unit: string;
  category: string;
  originalDonation: Donation;
}

export interface KnapsackOptimizationResult {
  capacity: number;
  totalWeightAllocated: number;
  totalValueObtained: number;
  remainingCapacity: number;
  selectedItems: KnapsackItem[];
  unselectedItems: KnapsackItem[];
  dpTable: number[][]; // Visual representation of DP matrix (truncated if large)
  stepTrace: {
    itemIndex: number;
    itemName: string;
    itemWeight: number;
    itemValue: number;
    decision: 'Included' | 'Excluded';
    reason: string;
  }[];
  executionTimeMs: number;
  theoreticalComplexity: string;
  spaceComplexity: string;
  fractionalComparison?: {
    fractionalTotalValue: number;
    fractionalItems: { item: KnapsackItem; fraction: number; allocatedWeight: number }[];
  };
}

/**
 * 0/1 Knapsack Dynamic Programming Algorithm for Food Allocation
 * 
 * Time Complexity: O(n * W)
 * Space Complexity: O(n * W)
 * 
 * Selects the optimal combination of non-splittable donation bundles to maximize
 * distribution urgency/value without exceeding vehicle or shelter capacity W.
 */
export function solve01Knapsack(
  donations: Donation[],
  maxCapacity: number
): KnapsackOptimizationResult {
  const startTime = performance.now();

  // Convert donations to Knapsack items
  const items: KnapsackItem[] = donations.map((d, index) => {
    // Weight = rounded quantity
    const weight = Math.max(1, Math.round(d.remainingQuantity));
    // Value = urgency score * base multiplier (combining remaining time urgency and beneficiary impact)
    const hoursRemaining = Math.max(0.1, (new Date(d.safeConsumptionDeadline).getTime() - Date.now()) / (1000 * 3600));
    const urgencyWeight = hoursRemaining <= 4 ? 40 : hoursRemaining <= 8 ? 25 : 10;
    const value = Math.round(urgencyWeight + (weight * 0.5));

    return {
      id: d.id,
      name: `${d.foodName} (#${index + 1})`,
      donorName: d.donorName,
      weight,
      value,
      unit: d.unit,
      category: d.category,
      originalDonation: d
    };
  });

  const n = items.length;
  const W = Math.max(1, Math.floor(maxCapacity));

  // DP table: (n + 1) x (W + 1)
  // dp[i][w] = max value using subset of first i items with max capacity w
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(W + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 0; w <= W; w++) {
      if (item.weight <= w) {
        dp[i][w] = Math.max(dp[i - 1][w], dp[i - 1][w - item.weight] + item.value);
      } else {
        dp[i][w] = dp[i - 1][w];
      }
    }
  }

  // Backtracking to find which items were chosen
  let currW = W;
  const selectedItems: KnapsackItem[] = [];
  const unselectedItems: KnapsackItem[] = [];
  const stepTrace: KnapsackOptimizationResult['stepTrace'] = [];

  for (let i = n; i > 0; i--) {
    const item = items[i - 1];
    // If the value came from including this item
    if (dp[i][currW] !== dp[i - 1][currW]) {
      selectedItems.push(item);
      stepTrace.unshift({
        itemIndex: i,
        itemName: item.name,
        itemWeight: item.weight,
        itemValue: item.value,
        decision: 'Included',
        reason: `Optimal: dp[${i}][${currW}] (${dp[i][currW]}) > dp[${i - 1}][${currW}] (${dp[i - 1][currW]}). Capacity reduced by ${item.weight}.`
      });
      currW -= item.weight;
    } else {
      unselectedItems.push(item);
      stepTrace.unshift({
        itemIndex: i,
        itemName: item.name,
        itemWeight: item.weight,
        itemValue: item.value,
        decision: 'Excluded',
        reason: item.weight > currW 
          ? `Weight ${item.weight} exceeds remaining capacity ${currW}.`
          : `Suboptimal value contribution compared to alternative combinations.`
      });
    }
  }

  const totalWeightAllocated = selectedItems.reduce((acc, it) => acc + it.weight, 0);
  const totalValueObtained = dp[n][W];

  // Fractional Knapsack Extension Calculation for Comparison
  // When donations can be partially divided, greedy choice by value/weight ratio achieves upper bound
  const sortedByRatio = [...items].sort((a, b) => (b.value / b.weight) - (a.value / a.weight));
  let fracRemainingCap = W;
  let fracTotalValue = 0;
  const fractionalItems: { item: KnapsackItem; fraction: number; allocatedWeight: number }[] = [];

  for (const it of sortedByRatio) {
    if (fracRemainingCap <= 0) break;
    if (it.weight <= fracRemainingCap) {
      fractionalItems.push({ item: it, fraction: 1.0, allocatedWeight: it.weight });
      fracRemainingCap -= it.weight;
      fracTotalValue += it.value;
    } else {
      const fraction = Number((fracRemainingCap / it.weight).toFixed(2));
      fractionalItems.push({ item: it, fraction, allocatedWeight: fracRemainingCap });
      fracTotalValue += it.value * fraction;
      fracRemainingCap = 0;
    }
  }

  const endTime = performance.now();

  // Downsample DP table for display if W is large to avoid UI lag
  const displayDpCols = Math.min(W + 1, 30);
  const sampledDpTable: number[][] = [];
  const colStep = Math.max(1, Math.floor(W / displayDpCols));
  
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let w = 0; w <= W; w += colStep) {
      row.push(dp[i][w]);
    }
    sampledDpTable.push(row);
  }

  return {
    capacity: W,
    totalWeightAllocated,
    totalValueObtained,
    remainingCapacity: W - totalWeightAllocated,
    selectedItems,
    unselectedItems,
    dpTable: sampledDpTable,
    stepTrace,
    executionTimeMs: Number((endTime - startTime).toFixed(3)),
    theoreticalComplexity: 'O(n * W)',
    spaceComplexity: 'O(n * W)',
    fractionalComparison: {
      fractionalTotalValue: Number(fracTotalValue.toFixed(2)),
      fractionalItems
    }
  };
}
