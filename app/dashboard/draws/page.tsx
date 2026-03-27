"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Calendar } from "lucide-react";
import { DrawCard } from "@/components/shared/DrawCard";
import { useSession } from "next-auth/react";
import SubscriptionGate from "@/components/shared/SubscriptionGate";

interface Draw {
  _id: string;
  month: number;
  year: number;
  numbers: number[];
  status: string;
  prizePool: number;
  results?: { fiveMatch: string[]; fourMatch: string[]; threeMatch: string[] };
}

interface Score {
  value: number;
}

export default function DashboardDrawsPage() {
  const { data: session } = useSession();
  const [draws, setDraws] = useState<Draw[]>([]);
  const [userScores, setUserScores] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [drawsRes, scoresRes] = await Promise.all([
        fetch("/api/draws?limit=12"),
        fetch("/api/scores"),
      ]);
      const [drawsData, scoresData] = await Promise.all([
        drawsRes.json(),
        scoresRes.json(),
      ]);
      setDraws(drawsData.draws || []);
      setUserScores((scoresData.scores || []).map((s: Score) => s.value));
      setLoading(false);
    }
    load();
  }, []);

  const publishedDraws = draws.filter((d) => d.status === "published");

  return (
    <SubscriptionGate message="Active subscription required to view draws and your match results.">
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="font-serif text-xl font-bold text-gold mb-1">My Draws</h2>
        <p className="text-gray-500 text-sm">See how your scores match against published draw numbers.</p>
        {userScores.length > 0 && (
          <div className="mt-3 flex gap-2 flex-wrap">
            <span className="text-xs text-gray-500">Your active scores:</span>
            {userScores.map((score, i) => (
              <span key={i} className="w-8 h-8 rounded-full bg-forest text-white text-xs flex items-center justify-center font-bold">
                {score}
              </span>
            ))}
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-48 bg-white rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : draws.length === 0 ? (
        <div className="card p-12 text-center">
          <Trophy className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No draws published yet.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {draws.map((draw, idx) => (
            <motion.div
              key={draw._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <DrawCard draw={draw} userScores={userScores} showResults />
            </motion.div>
          ))}
        </div>
      )}
    </div>
    </SubscriptionGate>
  );
}
