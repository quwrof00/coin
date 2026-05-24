import { parseCSV } from './parser';
import { normalizeData } from './normalizer';
import { matchTransactions } from './matcher';

/**
 * Orchestrates the full reconciliation pipeline: Parse -> Normalize -> Match.
 */
export const runReconciliation = async (userCsvString: string, exchangeCsvString: string) => {
  const userRaw = await parseCSV(userCsvString);
  const exchangeRaw = await parseCSV(exchangeCsvString);

  const userNormalized = normalizeData(userRaw, 'USER');
  const exchangeNormalized = normalizeData(exchangeRaw, 'EXCHANGE');

  const { userResults, exchangeResults } = matchTransactions(userNormalized, exchangeNormalized);

  // Merge the match results back into the original row data
  return {
    user: userNormalized.map((u, i) => ({ ...u, matchResult: userResults[i] })),
    exchange: exchangeNormalized.map((e, i) => ({ ...e, matchResult: exchangeResults[i] })),
  };
};
