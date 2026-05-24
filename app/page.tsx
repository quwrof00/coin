"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Upload, FileText, ArrowRight, Activity } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Home() {
  const router = useRouter();
  const [userCsv, setUserCsv] = useState<File | null>(null);
  const [exchangeCsv, setExchangeCsv] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: React.Dispatch<React.SetStateAction<File | null>>) => {
    if (e.target.files && e.target.files[0]) {
      setter(e.target.files[0]);
    }
  };

  const handleReconcile = async () => {
    if (!userCsv || !exchangeCsv) {
      setError('Please upload both CSV files to proceed.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('userCsv', userCsv);
      formData.append('exchangeCsv', exchangeCsv);

      const res = await fetch('/api/reconcile', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to reconcile');
      }

      const data = await res.json();
      router.push(`/report/${data.reportId}`);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 text-center max-w-3xl"
      >

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-[#d4af37] to-[#f59e0b] bg-clip-text text-transparent">
          Unify Your Transactions
        </h1>
        <p className="text-lg md:text-xl text-white/60 mb-12">
          Upload your personal and exchange CSVs. Our intelligent engine matches trades, identifies discrepancies, and gives you a crystal-clear report in seconds.
        </p>

        <div className="flex flex-col md:flex-row gap-6 w-full justify-center">
          {/* User CSV Upload */}
          <div className="flex-1 bg-secondary/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 transition-all hover:border-primary/50 relative group">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(212,175,55,0.2)]">
                <FileText size={32} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">User CSV</h3>
                <p className="text-sm text-white/50">Your personal wallet records</p>
              </div>
              <label className="mt-4 w-full cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-3 flex items-center justify-center gap-2 transition-colors">
                <Upload size={18} className="text-primary/70" />
                <span className="text-sm font-medium text-white/90">
                  {userCsv ? userCsv.name : 'Select File'}
                </span>
                <input type="file" accept=".csv" className="hidden" onChange={(e) => handleFileChange(e, setUserCsv)} />
              </label>
            </div>
          </div>

          {/* Exchange CSV Upload */}
          <div className="flex-1 bg-secondary/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 transition-all hover:border-accent/50 relative group">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                <FileText size={32} />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white">Exchange CSV</h3>
                <p className="text-sm text-white/50">Export from your crypto exchange</p>
              </div>
              <label className="mt-4 w-full cursor-pointer bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-3 flex items-center justify-center gap-2 transition-colors">
                <Upload size={18} className="text-accent/70" />
                <span className="text-sm font-medium text-white/90">
                  {exchangeCsv ? exchangeCsv.name : 'Select File'}
                </span>
                <input type="file" accept=".csv" className="hidden" onChange={(e) => handleFileChange(e, setExchangeCsv)} />
              </label>
            </div>
          </div>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-6 text-destructive text-sm bg-destructive/10 border border-destructive/20 py-2 px-4 rounded-lg">
            {error}
          </motion.div>
        )}

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleReconcile}
          disabled={loading || !userCsv || !exchangeCsv}
          className={cn(
            "mt-10 w-full md:w-auto px-8 py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all shadow-lg",
            loading || !userCsv || !exchangeCsv
              ? "bg-white/10 text-white/40 cursor-not-allowed"
              : "bg-primary text-black hover:brightness-110 shadow-primary/20 hover:shadow-primary/40"
          )}
        >
          {loading ? (
            <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
          ) : (
            <>
              Start Reconciliation
              <ArrowRight size={20} />
            </>
          )}
        </motion.button>
      </motion.div>
    </div>
  );
}
