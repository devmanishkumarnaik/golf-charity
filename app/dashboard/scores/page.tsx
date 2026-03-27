"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Target, Plus, Trash2, Info, CheckCircle } from "lucide-react";
import toast from "react-hot-toast";
import SubscriptionGate from "@/components/shared/SubscriptionGate";

interface Score {
  _id: string;
  value: number;
  date: string;
}

export default function ScoresPage() {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ value: "", date: new Date().toISOString().split("T")[0] });
  const [showForm, setShowForm] = useState(false);

  const fetchScores = async () => {
    setLoading(true);
    const res = await fetch("/api/scores");
    const data = await res.json();
    if (res.ok) setScores(data.scores || []);
    setLoading(false);
  };

  useEffect(() => { fetchScores(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = Number(form.value);
    if (value < 1 || value > 45) {
      toast.error("Score must be between 1 and 45 (Stableford format)");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value, date: form.date }),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error || "Failed to add score");
      } else {
        toast.success("Score added successfully!");
        setScores(data.scores || []);
        setForm({ value: "", date: new Date().toISOString().split("T")[0] });
        setShowForm(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (scoreId: string) => {
    const res = await fetch(`/api/scores?scoreId=${scoreId}`, { method: "DELETE" });
    const data = await res.json();
    if (res.ok) {
      setScores(data.scores || []);
      toast.success("Score removed");
    } else {
      toast.error(data.error);
    }
  };

  return (
    <SubscriptionGate message="You need an active subscription to enter and manage golf scores.">
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-bold text-gold">My Golf Scores</h2>
            <p className="text-gray-500 text-sm mt-1">
              Stableford format (1–45). Keep your latest 5 scores.
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-primary flex items-center gap-2 px-4 py-2 text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Score
          </button>
        </div>

        {/* Info Banner */}
        <div className="mt-4 flex items-start gap-3 rounded-xl p-4" style={{backgroundColor:"rgba(28,61,46,0.3)",border:"1px solid rgba(77,187,122,0.2)"}}>
          <Info className="w-5 h-5 text-forest flex-shrink-0 mt-0.5" />
          <div className="text-sm text-forest-700">
            <p className="font-semibold">Rolling 5-Score System</p>
            <p className="text-forest-600 mt-0.5">
              Only your latest 5 scores are kept. Adding a 6th will automatically replace the oldest. Scores are matched against monthly draw numbers.
            </p>
          </div>
        </div>
      </div>

      {/* Add Score Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="card overflow-hidden"
          >
            <div className="p-6">
              <h3 className="font-semibold text-gold mb-4">Enter New Score</h3>
              <form onSubmit={handleSubmit} className="grid sm:grid-cols-3 gap-4">
                <div className="sm:col-span-1">
                  <label className="label">Score (1–45)</label>
                  <input
                    type="number"
                    min="1"
                    max="45"
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: e.target.value })}
                    placeholder="e.g. 32"
                    required
                    className="input"
                  />
                </div>
                <div className="sm:col-span-1">
                  <label className="label">Date Played</label>
                  <input
                    type="date"
                    value={form.date}
                    max={new Date().toISOString().split("T")[0]}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    required
                    className="input"
                  />
                </div>
                <div className="sm:col-span-1 flex items-end gap-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <span className="w-4 h-4 border-2 border-forest-900/30 border-t-forest-900 rounded-full animate-spin" />
                    ) : (
                      <><CheckCircle className="w-4 h-4" /> Save Score</>
                    )}
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="btn-ghost">
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scores List */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gold">Score History</h3>
          <span className="text-sm text-gray-500">{scores.length}/5 slots used</span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-100 rounded-full h-2 mb-6">
          <div
            className="bg-forest rounded-full h-2 transition-all"
            style={{ width: `${(scores.length / 5) * 100}%` }}
          />
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : scores.length === 0 ? (
          <div className="text-center py-12">
            <Target className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500">No scores yet. Add your first Stableford score!</p>
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4 px-6 py-2.5 text-sm">
              Add First Score
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {scores.map((score, idx) => (
                <motion.div
                  key={score._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: idx * 0.05 }}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-forest text-white flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-2xl font-bold">{score.value}</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-charcoal">Stableford Score</p>
                    <p className="text-sm text-gray-400">
                      {new Date(score.date).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  {idx === 0 && (
                    <span className="badge-gold text-xs">Most Recent</span>
                  )}
                  <button
                    onClick={() => handleDelete(score._id)}
                    className="opacity-100 md:opacity-0 md:group-hover:opacity-100 p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-all flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
    </SubscriptionGate>
  );
}
