export interface NormalizedTransaction {
  originalIndex: number;
  raw: any;
  normalized: {
    timestamp: Date | null;
    asset: string | null;
    type: string | null;
    quantity: number | null;
  };
  isValid: boolean;
  issue?: string;
}

const ASSET_ALIASES: Record<string, string> = {
  bitcoin: 'BTC',
  ethereum: 'ETH',
  solana: 'SOL',
  cardano: 'ADA',
  xrp: 'XRP',
};

/**
 * Standardizes asset tickers (e.g. 'bitcoin' -> 'BTC').
 */
const normalizeAsset = (asset: string | undefined | null): string | null => {
  if (!asset) return null;
  const lower = asset.trim().toLowerCase();
  return ASSET_ALIASES[lower] || asset.trim().toUpperCase();
};

/**
 * Maps varying transaction types to a universal baseline (IN/OUT/BUY/SELL)
 * based on whether the data comes from the User or the Exchange.
 */
const normalizeType = (type: string | undefined | null, source: 'USER' | 'EXCHANGE'): string | null => {
  if (!type) return null;
  const t = type.trim().toUpperCase();
  
  if (source === 'USER') {
    if (t === 'TRANSFER_OUT' || t === 'WITHDRAWAL' || t === 'SEND') return 'IN';
    if (t === 'TRANSFER_IN' || t === 'DEPOSIT' || t === 'RECEIVE') return 'OUT';
  } else {
    if (t === 'TRANSFER_IN' || t === 'DEPOSIT') return 'IN';
    if (t === 'TRANSFER_OUT' || t === 'WITHDRAWAL') return 'OUT';
  }
  
  return t; // Preserves 'BUY' and 'SELL'
};

/**
 * Cleans CSV rows, standardizes keys, and flags invalid data.
 */
export const normalizeData = (data: any[], source: 'USER' | 'EXCHANGE'): NormalizedTransaction[] => {
  return data.map((row, index) => {
    // Utility to find the correct column regardless of case
    const getVal = (keys: string[]) => {
      const match = keys.find(k => row[k] !== undefined);
      return match ? String(row[match]) : null;
    };

    const timeStr = getVal(['Time', 'time', 'Timestamp', 'timestamp', 'Date', 'date']);
    const assetStr = getVal(['Asset', 'asset', 'Coin', 'coin', 'Currency', 'currency']);
    const typeStr = getVal(['Type', 'type', 'Action', 'action', 'Side', 'side']);
    const qtyStr = getVal(['Qty', 'qty', 'Quantity', 'quantity', 'Amount', 'amount']);

    let isValid = true;
    let issue: string | undefined;
    let timestamp: Date | null = null;

    if (timeStr) {
      timestamp = new Date(timeStr);
      if (isNaN(timestamp.getTime())) {
        isValid = false;
        issue = 'INVALID_TIMESTAMP';
        timestamp = null; // Prevents DB cast errors
      }
    } else {
      isValid = false;
      issue = 'MISSING_TIMESTAMP';
    }

    const asset = normalizeAsset(assetStr);
    if (!asset) {
      isValid = false;
      issue = 'MISSING_ASSET';
    }

    const type = normalizeType(typeStr, source);
    if (!type) {
      isValid = false;
      issue = 'MISSING_TYPE';
    }

    let quantity: number | null = null;
    if (qtyStr) {
      quantity = parseFloat(qtyStr);
      if (isNaN(quantity)) {
        isValid = false;
        issue = 'INVALID_QUANTITY';
      } else if (quantity < 0) {
        isValid = false;
        issue = 'NEGATIVE_QUANTITY';
      }
    } else {
      isValid = false;
      issue = 'MISSING_QUANTITY';
    }

    return {
      originalIndex: index,
      raw: row,
      normalized: { timestamp, asset, type, quantity },
      isValid,
      issue,
    };
  });
};
