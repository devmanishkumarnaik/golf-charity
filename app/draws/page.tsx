"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, TrendingUp, Calendar } from "lucide-react";
import { DrawCard } from "@/components/shared/DrawCard";

interface Draw {
  _id: string;
  month: number;
  year: number;
  numbers: number[];
  status: string;
  prizePool: number;
  jackpotCarryover: number;
  participantCount: number;
  results?: { fiveMatch: string[]; fourMatch: string[]; threeMatch: string[] };
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function DrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [jackpot, setJackpot] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/draws?limit=12")
      .then((r) => r.json())
      .then((d) => {
        setDraws(d.draws || []);
        setJackpot(d.jackpotCarryover || 0);
      })
      .finally(() => setLoading(false));
  }, []);

  const publishedDraws = draws.filter((d) => d.status === "published");
  const latestDraw = publishedDraws[0];

  return (
    <div className="min-h-screen bg-cream pt-24 pb-16">
      {/* Header */}
      <div className="py-16" style={{background:"linear-gradient(135deg,#0C1E17 0%,#080E0B 55%,#111A14 100%)"}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <Trophy className="w-10 h-10 text-gold mx-auto mb-4" />
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-4">Monthly Draws</h1>
            <p className="text-white/70 text-lg max-w-xl mx-auto">
              Check past results and see the current jackpot. Match your scores to win.
            </p>
          </motion.div>

          {/* Jackpot Banner */}
          {jackpot > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="mt-10 max-w-sm mx-auto bg-gold/20 border border-gold/40 rounded-2xl p-6 text-center"
            >
              <p className="text-gold text-sm font-semibold uppercase tracking-wider mb-2">Jackpot Rollover</p>
              <p className="font-serif text-4xl font-bold text-white">₹{jackpot.toLocaleString("en-IN")}</p>
              <p className="text-white/60 text-sm mt-2">Added to next month&apos;s prize pool</p>
            </motion.div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Draw Rules */}
        <div className="grid sm:grid-cols-3 gap-6 mb-12">
          {[
            { label: "5-Number Match", prize: "40% Pool", icon: Trophy, note: "Jackpot · Rolls Over" },
            { label: "4-Number Match", prize: "35% Pool", icon: TrendingUp, note: "Split equally" },
            { label: "3-Number Match", prize: "25% Pool", icon: Calendar, note: "Split equally" },
          ].map(({ label, prize, icon: Icon, note }) => (
            <div key={label} className="card p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-forest flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-gold" />
              </div>
              <div>
                <p className="font-semibold text-white/80">{label}</p>
                <p className="text-gold font-bold text-lg">{prize}</p>
                <p className="text-xs text-gray-400">{note}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Draws List */}
        <h2 className="section-title mb-8">Draw Results</h2>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-48 bg-white rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : draws.length === 0 ? (
          <div className="text-center py-20">
            <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No draws published yet. Check back soon!</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {draws.map((draw, idx) => (
              <motion.div
                key={draw._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <DrawCard draw={draw} showResults />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
