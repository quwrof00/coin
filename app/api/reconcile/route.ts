import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Report } from '@/models/Report';
import { Transaction } from '@/models/Transaction';
import { runReconciliation } from '@/lib/reconciliation';

/**
 * Handles CSV uploads, triggers reconciliation, and stores the results in the database.
 */
export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    
    const formData = await req.formData();
    const userFile = formData.get('userCsv') as File;
    const exchangeFile = formData.get('exchangeCsv') as File;

    if (!userFile || !exchangeFile) {
      return NextResponse.json({ error: 'Missing CSV files' }, { status: 400 });
    }

    // Process reconciliation
    const { user, exchange } = await runReconciliation(
      await userFile.text(), 
      await exchangeFile.text()
    );

    const report = new Report({ status: 'PROCESSING' });
    await report.save();

    const transactionsToInsert: any[] = [];
    const counts = {
      totalMatched: 0,
      totalConflicting: 0,
      totalUnmatchedUser: 0,
      totalUnmatchedExchange: 0,
      totalFlagged: 0,
    };

    // Helper to format transactions for database insertion
    const processItem = (item: any, source: 'USER' | 'EXCHANGE') => {
      const status = item.matchResult.status;

      if (status === 'MATCHED') counts.totalMatched++;
      else if (status === 'CONFLICTING') counts.totalConflicting++;
      else if (status === 'UNMATCHED_USER') counts.totalUnmatchedUser++;
      else if (status === 'UNMATCHED_EXCHANGE') counts.totalUnmatchedExchange++;
      else if (status === 'FLAGGED') counts.totalFlagged++;

      transactionsToInsert.push({
        reportId: report._id,
        source,
        raw: item.raw,
        normalized: item.normalized,
        status,
        issue: item.matchResult.issue,
        _tempLocalIndex: item.originalIndex,
        _tempMatchIndex: item.matchResult.matchedWithIndex,
      });
    };

    user.forEach((u) => processItem(u, 'USER'));
    exchange.forEach((e) => processItem(e, 'EXCHANGE'));

    // Deduplicate shared states (matches are counted twice initially)
    counts.totalMatched /= 2;
    counts.totalConflicting /= 2;

    const insertedTxs = await Transaction.insertMany(transactionsToInsert);

    // Link matched pairs together via their actual MongoDB _ids
    const userMap = new Map();
    const exchangeMap = new Map();

    insertedTxs.forEach((tx) => {
      const map = tx.source === 'USER' ? userMap : exchangeMap;
      map.set((tx as any)._tempLocalIndex, tx._id);
    });

    const bulkOps = insertedTxs.reduce((ops: any[], tx) => {
      const matchIdx = (tx as any)._tempMatchIndex;
      if (matchIdx !== undefined && matchIdx !== null) {
        const matchedWithId = tx.source === 'USER' ? exchangeMap.get(matchIdx) : userMap.get(matchIdx);
        if (matchedWithId) {
          ops.push({
            updateOne: {
              filter: { _id: tx._id },
              update: { $set: { matchedWith: matchedWithId } },
            },
          });
        }
      }
      return ops;
    }, []);

    if (bulkOps.length > 0) {
      await Transaction.bulkWrite(bulkOps);
    }

    report.status = 'COMPLETED';
    report.summary = counts;
    await report.save();

    return NextResponse.json({ reportId: report._id });
  } catch (error: any) {
    console.error('Reconciliation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
