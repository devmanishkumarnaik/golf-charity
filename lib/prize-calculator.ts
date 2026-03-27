/**
 * Prize Calculator
 * Distribution: 5-match = 40% (jackpot), 4-match = 35%, 3-match = 25%
 * Prizes split equally among winners in the same tier.
 */

export const PRIZE_DISTRIBUTION = {
  fiveMatch: 0.40,  // 40% - Jackpot, rolls over if unclaimed
  fourMatch: 0.35,  // 35%
  threeMatch: 0.25, // 25%
};

export interface PrizeBreakdown {
  totalPool: number;
  jackpotPool: number;  // includes carryover
  fourMatchPool: number;
  threeMatchPool: number;
  perWinner: {
    fiveMatch: number;
    fourMatch: number;
    threeMatch: number;
  };
  winnerCounts: {
    fiveMatch: number;
    fourMatch: number;
    threeMatch: number;
  };
}

/**
 * Calculate prize pool from active subscriber count
 * Each subscriber contributes ₹499/mo to pool. Platform takes a portion.
 * Prize pool = 50% of total subscription revenue (configurable)
 */
export function calculatePrizePool(
  activeSubscribers: number,
  monthlyRate: number = 499,
  poolPercentage: number = 0.5
): number {
  return Math.floor(activeSubscribers * monthlyRate * poolPercentage);
}

/**
 * Calculate prize breakdown for a draw
 */
export function calculatePrizes(
  totalPool: number,
  jackpotCarryover: number,
  winnerCounts: { fiveMatch: number; fourMatch: number; threeMatch: number }
): PrizeBreakdown {
  const jackpotPool = Math.floor(totalPool * PRIZE_DISTRIBUTION.fiveMatch) + jackpotCarryover;
  const fourMatchPool = Math.floor(totalPool * PRIZE_DISTRIBUTION.fourMatch);
  const threeMatchPool = Math.floor(totalPool * PRIZE_DISTRIBUTION.threeMatch);

  const perWinner = {
    fiveMatch:
      winnerCounts.fiveMatch > 0
        ? Math.floor(jackpotPool / winnerCounts.fiveMatch)
        : 0,
    fourMatch:
      winnerCounts.fourMatch > 0
        ? Math.floor(fourMatchPool / winnerCounts.fourMatch)
        : 0,
    threeMatch:
      winnerCounts.threeMatch > 0
        ? Math.floor(threeMatchPool / winnerCounts.threeMatch)
        : 0,
  };

  return {
    totalPool,
    jackpotPool,
    fourMatchPool,
    threeMatchPool,
    perWinner,
    winnerCounts,
  };
}

/**
 * Format currency in INR
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate charity contribution from subscription
 */
export function calculateCharityContribution(
  subscriptionAmount: number,
  charityPercent: number
): number {
  return Math.floor(subscriptionAmount * (charityPercent / 100));
}
