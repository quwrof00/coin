import mongoose, { Schema, Document, Model } from 'mongoose';

export type TransactionStatus =
  | 'MATCHED'
  | 'CONFLICTING'
  | 'UNMATCHED_USER'
  | 'UNMATCHED_EXCHANGE'
  | 'FLAGGED';

export interface ITransaction extends Document {
  reportId: mongoose.Types.ObjectId;
  source: 'USER' | 'EXCHANGE';
  raw: any;
  normalized: {
    timestamp: Date | null;
    asset: string | null;
    type: string | null;
    quantity: number | null;
  };
  status: TransactionStatus;
  issue?: string;
  matchedWith?: mongoose.Types.ObjectId;
}

const TransactionSchema: Schema = new Schema({
  reportId: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
  source: { type: String, enum: ['USER', 'EXCHANGE'], required: true },
  raw: { type: Schema.Types.Mixed, required: true },
  normalized: {
    timestamp: { type: Date, default: null },
    asset: { type: String, default: null },
    type: { type: String, default: null },
    quantity: { type: Number, default: null },
  },
  status: {
    type: String,
    enum: ['MATCHED', 'CONFLICTING', 'UNMATCHED_USER', 'UNMATCHED_EXCHANGE', 'FLAGGED'],
    required: true,
  },
  issue: { type: String },
  matchedWith: { type: Schema.Types.ObjectId, ref: 'Transaction' },
});

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction || mongoose.model<ITransaction>('Transaction', TransactionSchema);
