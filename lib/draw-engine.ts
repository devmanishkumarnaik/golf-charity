/**
 * Draw Engine
 * Generates 5 winning numbers for a monthly draw.
 * Two modes:
 * 1. Random: standard lottery-style random selection from 1-45
 * 2. Algorithmic: weighted by most/least frequent user scores
 */

export interface DrawEngineResult {
  numbers: number[];
  method: "random" | "algorithmic";
  metadata?: {
    scoreFrequencies?: Record<number, number>;
    weightingApplied?: boolean;
  };
}

/**
 * Generate 5 unique random numbers in range 1-45
 */
export function randomDraw(): DrawEngineResult {
  const numbers: number[] = [];
  const pool = Array.from({ length: 45 }, (_, i) => i + 1);

  while (numbers.length < 5) {
    const idx = Math.floor(Math.random() * pool.length);
    numbers.push(pool.splice(idx, 1)[0]);
  }

  return {
    numbers: numbers.sort((a, b) => a - b),
    method: "random",
  };
}

/**
 * Algorithmic draw — weighted by most frequent user scores
 * Higher frequency scores have higher probability of being drawn
 */
export function algorithmicDraw(
  allUserScores: number[][]
): DrawEngineResult {
  if (!allUserScores || allUserScores.length === 0) {
    return randomDraw();
  }

  // Count frequency of each score value (1-45)
  const scoreFrequencies: Record<number, number> = {};
  for (let i = 1; i <= 45; i++) {
    scoreFrequencies[i] = 0;
  }

  allUserScores.flat().forEach((score) => {
    if (score >= 1 && score <= 45) {
      scoreFrequencies[score]++;
    }
  });

  // Build weighted pool: scores with higher frequency get more entries
  const weightedPool: number[] = [];
  for (let num = 1; num <= 45; num++) {
    const freq = scoreFrequencies[num];
    // Give each number at least 1 entry, plus extra based on frequency
    const weight = 1 + freq;
    for (let w = 0; w < weight; w++) {
      weightedPool.push(num);
    }
  }

  // Select 5 unique numbers from weighted pool
  const numbers: number[] = [];
  const poolCopy = [...weightedPool];

  while (numbers.length < 5 && poolCopy.length > 0) {
    const idx = Math.floor(Math.random() * poolCopy.length);
    const picked = poolCopy[idx];

    if (!numbers.includes(picked)) {
      numbers.push(picked);
    }

    // Remove all instances of this number from pool to avoid duplicates
    for (let i = poolCopy.length - 1; i >= 0; i--) {
      if (poolCopy[i] === picked) {
        poolCopy.splice(i, 1);
      }
    }
  }

  // Fallback if we couldn't get 5 unique numbers
  if (numbers.length < 5) {
    return randomDraw();
  }

  return {
    numbers: numbers.sort((a, b) => a - b),
    method: "algorithmic",
    metadata: {
      scoreFrequencies,
      weightingApplied: true,
    },
  };
}

/**
 * Check how many of a user's scores match the draw numbers
 */
export function checkMatch(
  userScores: number[],
  drawNumbers: number[]
): { matchCount: number; matchedNumbers: number[] } {
  const matchedNumbers = userScores.filter((score) =>
    drawNumbers.includes(score)
  );
  return {
    matchCount: matchedNumbers.length,
    matchedNumbers,
  };
}

/**
 * Find all winners from a draw
 */
export interface DrawParticipant {
  userId: string;
  scores: number[];
}

export interface DrawWinner {
  userId: string;
  matchType: 3 | 4 | 5;
  matchedNumbers: number[];
  userScores: number[];
}

export function findDrawWinners(
  participants: DrawParticipant[],
  drawNumbers: number[]
): DrawWinner[] {
  const winners: DrawWinner[] = [];

  participants.forEach((participant) => {
    const { matchCount, matchedNumbers } = checkMatch(
      participant.scores,
      drawNumbers
    );

    if (matchCount >= 3) {
      winners.push({
        userId: participant.userId,
        matchType: Math.min(matchCount, 5) as 3 | 4 | 5,
        matchedNumbers,
        userScores: participant.scores,
      });
    }
  });

  return winners;
}
