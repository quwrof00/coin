"use client";

import { useEffect, useState, use } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import Link from 'next/link';

interface ReportData {
  report: {
    _id: string;
    status: string;
    summary: {
      totalMatched: number;
      totalConflicting: number;
      totalUnmatchedUser: number;
      totalUnmatchedExchange: number;
      totalFlagged: number;
    };
    createdAt: string;
  };
  transactions: any[];
}

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('ALL');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const res = await fetch(`/api/report/${id}`);
        if (!res.ok) throw new Error('Failed to load report');
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-white">
        <AlertTriangle size={48} className="text-destructive mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading Report</h2>
        <p className="text-white/60 mb-6">{error}</p>
        <Link href="/" className="px-6 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-colors text-primary">
          Go Back
        </Link>
      </div>
    );
  }

  const { summary } = data.report;
  const filteredTxs = data.transactions.filter(tx => filter === 'ALL' || tx.status === filter);

  return (
    <div className="min-h-screen bg-background text-foreground p-6 md:p-12 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <Link href="/" className="inline-flex items-center gap-2 text-white/50 hover:text-primary transition-colors mb-8">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-br from-[#d4af37] to-[#f59e0b] bg-clip-text text-transparent">
            Reconciliation Report
          </h1>
          <p className="text-white/50">ID: {data.report._id}</p>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
          <SummaryCard icon={<CheckCircle className="text-success" />} title="Matched" count={summary.totalMatched} onClick={() => setFilter('MATCHED')} active={filter === 'MATCHED'} activeColor="success" />
          <SummaryCard icon={<AlertTriangle className="text-warning" />} title="Conflicting" count={summary.totalConflicting} onClick={() => setFilter('CONFLICTING')} active={filter === 'CONFLICTING'} activeColor="warning" />
          <SummaryCard icon={<Info className="text-[#3b82f6]" />} title="Unmatched (User)" count={summary.totalUnmatchedUser} onClick={() => setFilter('UNMATCHED_USER')} active={filter === 'UNMATCHED_USER'} activeColor="blue" />
          <SummaryCard icon={<Info className="text-accent" />} title="Unmatched (Exchange)" count={summary.totalUnmatchedExchange} onClick={() => setFilter('UNMATCHED_EXCHANGE')} active={filter === 'UNMATCHED_EXCHANGE'} activeColor="accent" />
          <SummaryCard icon={<XCircle className="text-destructive" />} title="Flagged (Bad Data)" count={summary.totalFlagged} onClick={() => setFilter('FLAGGED')} active={filter === 'FLAGGED'} activeColor="destructive" />
        </div>

        {/* Transactions Table */}
        <div className="bg-secondary/40 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md shadow-xl">
          <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20">
            <h2 className="text-lg font-semibold text-primary">
              {filter === 'ALL' ? 'All Transactions' : `${filter.replace('_', ' ')} Transactions`}
            </h2>
            {filter !== 'ALL' && (
              <button onClick={() => setFilter('ALL')} className="text-sm text-white/50 hover:text-primary transition-colors">
                Clear Filter
              </button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-black/20 text-white/50 border-b border-white/10">
                <tr>
                  <th className="p-4 font-medium">Source</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Asset</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Quantity</th>
                  <th className="p-4 font-medium">Timestamp</th>
                  <th className="p-4 font-medium">Issue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredTxs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-white/40">
                      No transactions found for this filter.
                    </td>
                  </tr>
                ) : (
                  filteredTxs.map((tx) => (
                    <tr key={tx._id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-md text-xs font-medium ${tx.source === 'USER' ? 'bg-[#3b82f6]/20 text-[#3b82f6]' : 'bg-accent/20 text-accent'}`}>
                          {tx.source}
                        </span>
                      </td>
                      <td className="p-4">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="p-4 font-mono text-primary/80">{tx.normalized.asset || '-'}</td>
                      <td className="p-4">{tx.normalized.type || '-'}</td>
                      <td className="p-4 font-mono">{tx.normalized.quantity !== null ? tx.normalized.quantity : '-'}</td>
                      <td className="p-4 text-white/60">
                        {tx.normalized.timestamp ? new Date(tx.normalized.timestamp).toLocaleString() : '-'}
                      </td>
                      <td className="p-4 text-destructive text-xs">{tx.issue || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ icon, title, count, onClick, active, activeColor }: any) {
  const colorMap: any = {
    success: 'border-success/50 bg-success/10 shadow-[0_0_15px_rgba(16,185,129,0.15)]',
    warning: 'border-warning/50 bg-warning/10 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
    blue: 'border-[#3b82f6]/50 bg-[#3b82f6]/10 shadow-[0_0_15px_rgba(59,130,246,0.15)]',
    accent: 'border-accent/50 bg-accent/10 shadow-[0_0_15px_rgba(245,158,11,0.15)]',
    destructive: 'border-destructive/50 bg-destructive/10 shadow-[0_0_15px_rgba(239,68,68,0.15)]',
  };

  return (
    <div 
      onClick={onClick}
      className={`p-6 rounded-2xl border cursor-pointer transition-all ${
        active 
          ? colorMap[activeColor]
          : 'bg-secondary/40 border-white/10 hover:border-white/20 hover:bg-secondary/60'
      }`}
    >
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h3 className="text-sm font-medium text-white/70">{title}</h3>
      </div>
      <p className="text-3xl font-bold font-mono">{count}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    MATCHED: 'bg-success/20 text-success border-success/30',
    CONFLICTING: 'bg-warning/20 text-warning border-warning/30',
    UNMATCHED_USER: 'bg-[#3b82f6]/20 text-[#3b82f6] border-[#3b82f6]/30',
    UNMATCHED_EXCHANGE: 'bg-accent/20 text-accent border-accent/30',
    FLAGGED: 'bg-destructive/20 text-destructive border-destructive/30',
  };
  
  return (
    <span className={`px-2 py-1 text-xs font-medium border rounded-full ${styles[status] || 'bg-white/10'}`}>
      {status}
    </span>
  );
}
