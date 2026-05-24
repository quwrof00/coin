import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Transaction } from '@/models/Transaction';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const id = (await params).id;

    const unmatchedTxs = await Transaction.find({
      reportId: id,
      status: { $in: ['UNMATCHED_USER', 'UNMATCHED_EXCHANGE'] },
    });

    return NextResponse.json({ transactions: unmatchedTxs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
