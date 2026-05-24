import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Report } from '@/models/Report';
import { Transaction } from '@/models/Transaction';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await dbConnect();
    const id = (await params).id;

    const report = await Report.findById(id);
    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    // We'll populate matchedWith if possible, but it's simpler to just return all txs and group on frontend,
    // or return populated data.
    const transactions = await Transaction.find({ reportId: id }).populate('matchedWith');

    return NextResponse.json({
      report,
      transactions,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
