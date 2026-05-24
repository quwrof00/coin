import { NormalizedTransaction } from './normalizer';

export interface MatchResult {
  status: 'MATCHED' | 'CONFLICTING' | 'UNMATCHED_USER' | 'UNMATCHED_EXCHANGE' | 'FLAGGED';
  issue?: string;
  matchedWithIndex?: number;
  matchedWithSource?: 'USER' | 'EXCHANGE';
}

/**
 * Finds corresponding trades between User and Exchange arrays based on tolerances.
 */
export const matchTransactions = (
  userTxs: NormalizedTransaction[],
  exchangeTxs: NormalizedTransaction[],
  timeToleranceMs = 5 * 60 * 1000, // 5 minutes
  qtyTolerancePct = 0.01 // 1% relative
): { userResults: MatchResult[]; exchangeResults: MatchResult[] } => {
  const userResults: MatchResult[] = new Array(userTxs.length);
  const exchangeResults: MatchResult[] = new Array(exchangeTxs.length);

  // Initialize defaults (Flagged or Unmatched)
  for (let i = 0; i < userTxs.length; i++) {
    userResults[i] = userTxs[i].isValid ? { status: 'UNMATCHED_USER' } : { status: 'FLAGGED', issue: userTxs[i].issue };
  }

  for (let j = 0; j < exchangeTxs.length; j++) {
    exchangeResults[j] = exchangeTxs[j].isValid ? { status: 'UNMATCHED_EXCHANGE' } : { status: 'FLAGGED', issue: exchangeTxs[j].issue };
  }

  // Track matched indices to prevent duplicate pairing
  const exchangeMatched = new Set<number>();

  for (let i = 0; i < userTxs.length; i++) {
    const userTx = userTxs[i];
    if (!userTx.isValid) continue;

    let bestCandidateIndex = -1;
    let minTimeDiff = Infinity;
    let candidateStatus: 'MATCHED' | 'CONFLICTING' | null = null;

    for (let j = 0; j < exchangeTxs.length; j++) {
      if (exchangeMatched.has(j)) continue;
      
      const exTx = exchangeTxs[j];
      if (!exTx.isValid) continue;
      if (userTx.normalized.asset !== exTx.normalized.asset) continue;
      if (userTx.normalized.type !== exTx.normalized.type) continue;

      const timeDiff = Math.abs(userTx.normalized.timestamp!.getTime() - exTx.normalized.timestamp!.getTime());

      if (timeDiff <= timeToleranceMs) {
        const q1 = userTx.normalized.quantity!;
        const q2 = exTx.normalized.quantity!;
        const qtyDiff = Math.abs(q1 - q2);
        
        const isMatched = (qtyDiff / Math.max(q1, 0.000001) <= qtyTolerancePct) || qtyDiff <= 0.001;

        if (timeDiff < minTimeDiff) {
          minTimeDiff = timeDiff;
          bestCandidateIndex = j;
          candidateStatus = isMatched ? 'MATCHED' : 'CONFLICTING';
        }
      }
    }

    if (bestCandidateIndex !== -1 && candidateStatus) {
      exchangeMatched.add(bestCandidateIndex);
      
      userResults[i] = {
        status: candidateStatus,
        matchedWithIndex: bestCandidateIndex,
        matchedWithSource: 'EXCHANGE',
      };
      
      exchangeResults[bestCandidateIndex] = {
        status: candidateStatus,
        matchedWithIndex: i,
        matchedWithSource: 'USER',
      };
    }
  }

  return { userResults, exchangeResults };
};
