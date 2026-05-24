import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IReport extends Document {
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'ERROR';
  summary: {
    totalMatched: number;
    totalConflicting: number;
    totalUnmatchedUser: number;
    totalUnmatchedExchange: number;
    totalFlagged: number;
  };
  createdAt: Date;
}

const ReportSchema: Schema = new Schema({
  status: {
    type: String,
    enum: ['PENDING', 'PROCESSING', 'COMPLETED', 'ERROR'],
    default: 'PENDING',
  },
  summary: {
    totalMatched: { type: Number, default: 0 },
    totalConflicting: { type: Number, default: 0 },
    totalUnmatchedUser: { type: Number, default: 0 },
    totalUnmatchedExchange: { type: Number, default: 0 },
    totalFlagged: { type: Number, default: 0 },
  },
  createdAt: { type: Date, default: Date.now },
});

export const Report: Model<IReport> =
  mongoose.models.Report || mongoose.model<IReport>('Report', ReportSchema);
