import { Donation, FoodRequest } from '../types';

export interface UrgencyScoreBreakdown {
  donationId: string;
  foodName: string;
  donorName: string;
  hoursRemaining: number;
  timeUrgencyFactor: number; // 0 - 50 points
  quantityFactor: number;    // 0 - 25 points
  categoryFactor: number;    // 0 - 15 points
  safetyStatusScore: number; // multiplier (0 if unsafe, 1 if verified)
  compositeUrgencyScore: number; // 0 - 100
  urgencyRank: number;
  isEligibleForMatching: boolean;
  disqualificationReason?: string;
}

export interface GreedyPrioritizationResult {
  sortedDonations: Donation[];
  scoreBreakdowns: UrgencyScoreBreakdown[];
  executionTimeMs: number;
  filteredUnsafeCount: number;
  totalProcessedCount: number;
  algorithmSummary: {
    complexity: string;
    stepCount: number;
    description: string;
  };
}

/**
 * Greedy Urgency Prioritization Algorithm
 * Time Complexity: O(n log n) due to comparison sort
 * Space Complexity: O(n) for auxiliary scoring records
 *
 * Prioritizes donations that are most time-critical while respecting food safety constraints.
 */
export function prioritizeDonationsGreedy(
  donations: Donation[],
  requests?: FoodRequest[],
  currentTime: Date = new Date()
): GreedyPrioritizationResult {
  const startTime = performance.now();
  const breakdowns: UrgencyScoreBreakdown[] = [];
  let filteredUnsafeCount = 0;
  let stepCount = 0;

  // Step 1: Filter unsafe and calculate urgency score for each donation
  const scoredDonations: { donation: Donation; breakdown: UrgencyScoreBreakdown }[] = [];

  for (const donation of donations) {
    stepCount++;
    const deadline = new Date(donation.safeConsumptionDeadline);
    const msRemaining = deadline.getTime() - currentTime.getTime();
    const hoursRemaining = msRemaining / (1000 * 60 * 60);

    // Rule 1: Exclude food if safe consumption deadline has passed
    if (hoursRemaining <= 0) {
      filteredUnsafeCount++;
      breakdowns.push({
        donationId: donation.id,
        foodName: donation.foodName,
        donorName: donation.donorName,
        hoursRemaining: Math.max(0, hoursRemaining),
        timeUrgencyFactor: 0,
        quantityFactor: 0,
        categoryFactor: 0,
        safetyStatusScore: 0,
        compositeUrgencyScore: 0,
        urgencyRank: -1,
        isEligibleForMatching: false,
        disqualificationReason: 'Safe consumption deadline has passed. Food safety protocol prohibits redistribution.'
      });
      continue;
    }

    // Rule 2: Exclude if marked unsafe or cancelled
    if (!donation.safetyVerified || donation.status === 'Expired' || donation.status === 'Cancelled') {
      filteredUnsafeCount++;
      breakdowns.push({
        donationId: donation.id,
        foodName: donation.foodName,
        donorName: donation.donorName,
        hoursRemaining,
        timeUrgencyFactor: 0,
        quantityFactor: 0,
        categoryFactor: 0,
        safetyStatusScore: 0,
        compositeUrgencyScore: 0,
        urgencyRank: -1,
        isEligibleForMatching: false,
        disqualificationReason: !donation.safetyVerified 
          ? 'Mandatory safety check unverified.' 
          : `Donation is in ${donation.status} status.`
      });
      continue;
    }

    // Rule 3: Available quantity must be > 0
    if (donation.remainingQuantity <= 0) {
      continue;
    }

    // Mathematical Urgency Formulation:
    // 1. Time factor: Higher as hours remaining decreases.
    // Critical window: <= 4 hours gives maximum urgency; 4-8 hours high; 8-24 hours moderate.
    let timeUrgency = 0;
    if (hoursRemaining <= 2) {
      timeUrgency = 50; // Maximum urgency
    } else if (hoursRemaining <= 4) {
      timeUrgency = 40 + (4 - hoursRemaining) * 5;
    } else if (hoursRemaining <= 8) {
      timeUrgency = 25 + (8 - hoursRemaining) * 3.75;
    } else if (hoursRemaining <= 24) {
      timeUrgency = 10 + (24 - hoursRemaining) * 0.9375;
    } else {
      timeUrgency = Math.max(2, 10 - (hoursRemaining - 24) * 0.2);
    }

    // 2. Quantity factor: Normalize up to 25 points
    // Larger volume provides greater impact but is scaled logarithmically
    const quantityFactor = Math.min(25, Math.log10(donation.remainingQuantity + 1) * 10);

    // 3. Category factor: Cooked meals perish quickest (15 pts), dairy (12 pts), bread (10 pts), produce (8 pts)
    let categoryFactor = 10;
    switch (donation.category) {
      case 'cooked_meals':
        categoryFactor = 15;
        break;
      case 'dairy_beverages':
        categoryFactor = 12;
        break;
      case 'bread_bakery':
        categoryFactor = 10;
        break;
      case 'raw_produce':
        categoryFactor = 8;
        break;
      case 'packaged_food':
        categoryFactor = 5;
        break;
    }

    // Composite urgency score (0 - 100)
    const compositeScore = Number((timeUrgency + quantityFactor + categoryFactor).toFixed(2));

    const breakdown: UrgencyScoreBreakdown = {
      donationId: donation.id,
      foodName: donation.foodName,
      donorName: donation.donorName,
      hoursRemaining: Number(hoursRemaining.toFixed(2)),
      timeUrgencyFactor: Number(timeUrgency.toFixed(2)),
      quantityFactor: Number(quantityFactor.toFixed(2)),
      categoryFactor,
      safetyStatusScore: 1.0,
      compositeUrgencyScore: compositeScore,
      urgencyRank: 0,
      isEligibleForMatching: true
    };

    scoredDonations.push({ donation, breakdown });
  }

  // Step 2: Sort descending by composite urgency score (Greedy choice property)
  // O(n log n) sorting
  scoredDonations.sort((a, b) => b.breakdown.compositeUrgencyScore - a.breakdown.compositeUrgencyScore);

  const sortedDonations: Donation[] = [];
  scoredDonations.forEach((item, index) => {
    item.breakdown.urgencyRank = index + 1;
    breakdowns.push(item.breakdown);
    sortedDonations.push(item.donation);
  });

  const endTime = performance.now();

  return {
    sortedDonations,
    scoreBreakdowns: breakdowns,
    executionTimeMs: Number((endTime - startTime).toFixed(3)),
    filteredUnsafeCount,
    totalProcessedCount: donations.length,
    algorithmSummary: {
      complexity: 'O(n log n)',
      stepCount,
      description: 'Filter unverified/expired food, score donations by composite time-decay urgency, and sort greedily.'
    }
  };
}
