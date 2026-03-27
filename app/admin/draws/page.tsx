"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Play, Send, Eye, X, Dices, Trophy, Trash2, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";

interface Draw {
  _id: string;
  month: number;
  year: number;
  numbers: number[];
  logicType: "random" | "algorithmic";
  status: "draft" | "simulated" | "published";
  prizePool: number;
  jackpotCarryover: number;
  totalPrizePaid: number;
  results?: {
    fiveMatch: string[];
    fourMatch: string[];
    threeMatch: string[];
  };
  simulationData?: {
    numbers: number[];
    runAt: string;
  };
  createdAt: string;
}

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const statusStyle = (s: string) => {
  if (s === "published") return "bg-green-100 text-green-700";
  if (s === "simulated") return "bg-blue-100 text-blue-700";
  return "bg-gray-100 text-gray-500";
};

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [simResult, setSimResult] = useState<{
    numbers: number[];
    winnerCounts: { fiveMatch: number; fourMatch: number; threeMatch: number };
    prizes: { jackpotPool: number; fourMatchPool: number; threeMatchPool: number; perWinner: { fiveMatch: number; fourMatch: number; threeMatch: number } };
    totalParticipants: number;
    drawId: string;
  } | null>(null);
  const [form, setForm] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    logicType: "random" as "random" | "algorithmic",
  });

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteConfirmDraw, setDeleteConfirmDraw] = useState<Draw | null>(null);
  const [deletingDraw, setDeletingDraw] = useState(false);

  const fetchDraws = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/draws");
      const data = await res.json();
      setDraws(data.draws || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDraws();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/draws", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        toast.success("Draw created");
        setShowCreate(false);
        fetchDraws();
      } else {
        const d = await res.json();
        toast.error(d.error || "Failed to create draw");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleSimulate = async (drawId: string) => {
    setActionLoading(drawId + "-sim");
    try {
      const res = await fetch(`/api/draws/${drawId}/simulate`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        toast.success("Draw simulated successfully");
        setSimResult({ ...data, drawId });
        fetchDraws();
      } else {
        toast.error(data.error || "Simulation failed");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handlePublish = async (drawId: string) => {
    if (!confirm("Are you sure you want to publish this draw? This action cannot be undone.")) return;
    setActionLoading(drawId + "-pub");
    try {
      const res = await fetch(`/api/draws/${drawId}/publish`, { method: "POST" });
      if (res.ok) {
        toast.success("Draw published! Winners notified.");
        fetchDraws();
      } else {
        const d = await res.json();
        toast.error(d.error || "Publish failed");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteDraw = async () => {
    if (!deleteConfirmDraw) return;
    setDeletingDraw(true);
    try {
      const res = await fetch(`/api/draws?drawId=${deleteConfirmDraw._id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success(`${MONTHS[deleteConfirmDraw.month - 1]} ${deleteConfirmDraw.year} draw deleted`);
        setDeleteConfirmDraw(null);
        fetchDraws();
      } else {
        const d = await res.json();
        toast.error(d.error || "Failed to delete draw");
      }
    } finally {
      setDeletingDraw(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>Draw Management</h1>
          <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>Create, simulate, and publish monthly lottery draws</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-[#1C3D2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" /> New Draw
        </button>
      </div>

      {/* Draws List */}
      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl animate-pulse border border-gray-100" />
          ))
        ) : draws.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Dices className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">No draws created yet</p>
          </div>
        ) : (
          draws.map((draw, i) => (
            <motion.div
              key={draw._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-[#1C3D2E]/10 rounded-xl flex items-center justify-center">
                    <Dices className="w-6 h-6 text-[#1C3D2E]" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-gray-900">
                        {MONTHS[draw.month - 1]} {draw.year}
                      </h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusStyle(draw.status)}`}>
                        {draw.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                        {draw.logicType}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-xs text-gray-500">
                        Prize Pool: ₹{draw.prizePool.toLocaleString("en-IN")}
                      </span>
                      {draw.jackpotCarryover > 0 && (
                        <span className="text-xs text-[#B8963E] font-medium">
                          + ₹{draw.jackpotCarryover.toLocaleString("en-IN")} carryover
                        </span>
                      )}
                    </div>
                    {/* Show simulated numbers for simulated draws */}
                    {draw.status === "simulated" && draw.simulationData?.numbers && draw.simulationData.numbers.length > 0 && (
                      <div className="mt-2">
                        <p className="text-xs text-blue-500 font-medium mb-1">Simulated Numbers (preview):</p>
                        <div className="flex items-center gap-1">
                          {draw.simulationData.numbers.map((n) => (
                            <span key={n} className="w-7 h-7 bg-blue-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                              {n}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {draw.numbers.length > 0 && (
                      <div className="flex items-center gap-1 mt-2">
                        {draw.numbers.map((n) => (
                          <span key={n} className="w-7 h-7 bg-[#1C3D2E] text-white text-xs font-bold rounded-full flex items-center justify-center">
                            {n}
                          </span>
                        ))}
                      </div>
                    )}
                    {draw.results && (
                      <div className="flex gap-3 mt-1">
                        <span className="text-xs text-gray-500">5-match: {draw.results.fiveMatch.length}</span>
                        <span className="text-xs text-gray-500">4-match: {draw.results.fourMatch.length}</span>
                        <span className="text-xs text-gray-500">3-match: {draw.results.threeMatch.length}</span>
                        {draw.totalPrizePaid > 0 && (
                          <span className="text-xs text-[#B8963E] font-medium">
                            Paid: ₹{draw.totalPrizePaid.toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {draw.status === "draft" && (
                    <button
                      onClick={() => handleSimulate(draw._id)}
                      disabled={actionLoading === draw._id + "-sim"}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5" />
                      {actionLoading === draw._id + "-sim" ? "Simulating..." : "Simulate"}
                    </button>
                  )}
                  {draw.status === "simulated" && (
                    <>
                      <button
                        onClick={() => handleSimulate(draw._id)}
                        disabled={!!actionLoading}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
                      >
                        <Eye className="w-3.5 h-3.5" /> Re-simulate
                      </button>
                      <button
                        onClick={() => handlePublish(draw._id)}
                        disabled={actionLoading === draw._id + "-pub"}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1C3D2E] text-white rounded-lg text-xs font-medium hover:bg-[#1C3D2E]/90 transition-colors disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {actionLoading === draw._id + "-pub" ? "Publishing..." : "Publish"}
                      </button>
                    </>
                  )}
                  {draw.status === "published" && (
                    <span className="text-xs text-green-600 font-medium">Published ✓</span>
                  )}
                  {draw.status !== "published" && (
                    <button
                      onClick={() => setDeleteConfirmDraw(draw)}
                      disabled={!!actionLoading}
                      title="Delete Draw"
                      className="p-1.5 rounded-lg transition-colors disabled:opacity-40"
                      style={{ color: "rgba(255,255,255,0.4)" }}
                      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#f87171"; (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(239,68,68,0.1)"; }}
                      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Simulation Results Modal */}
      <AnimatePresence>
        {simResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setSimResult(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Simulation Results</h2>
                  <p className="text-xs text-gray-500 mt-0.5">{simResult.totalParticipants} participants</p>
                </div>
                <button onClick={() => setSimResult(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              {/* Draw Numbers */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Simulated Draw Numbers</p>
                <div className="flex gap-2">
                  {simResult.numbers.map((n) => (
                    <span key={n} className="w-10 h-10 bg-[#1C3D2E] text-white font-bold rounded-full flex items-center justify-center">
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              {/* Winner Counts */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "5-Match", count: simResult.winnerCounts.fiveMatch, prize: simResult.prizes.perWinner.fiveMatch, color: "bg-yellow-50 border-yellow-200" },
                  { label: "4-Match", count: simResult.winnerCounts.fourMatch, prize: simResult.prizes.perWinner.fourMatch, color: "bg-blue-50 border-blue-200" },
                  { label: "3-Match", count: simResult.winnerCounts.threeMatch, prize: simResult.prizes.perWinner.threeMatch, color: "bg-green-50 border-green-200" },
                ].map(({ label, count, prize, color }) => (
                  <div key={label} className={`p-3 rounded-xl border text-center ${color}`}>
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <Trophy className="w-3.5 h-3.5 text-gray-500" />
                      <span className="text-xs font-semibold text-gray-700">{label}</span>
                    </div>
                    <p className="text-xl font-bold text-gray-900">{count}</p>
                    <p className="text-[10px] text-gray-500">
                      {count > 0 ? `₹${prize.toLocaleString("en-IN")} each` : "No winners"}
                    </p>
                  </div>
                ))}
              </div>
              {simResult.winnerCounts.fiveMatch === 0 && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 mb-4 text-xs text-amber-700">
                  <p className="font-semibold">Jackpot Rollover</p>
                  <p>No 5-match winner. ₹{simResult.prizes.jackpotPool.toLocaleString("en-IN")} carries over to next draw.</p>
                </div>
              )}
              <button
                onClick={() => setSimResult(null)}
                className="w-full px-4 py-2.5 bg-[#1C3D2E] text-white rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Draw Confirm Modal */}
      <AnimatePresence>
        {deleteConfirmDraw && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
            onClick={(e) => e.target === e.currentTarget && setDeleteConfirmDraw(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl p-6 shadow-2xl"
              style={{ backgroundColor: "#0F1A14", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: "rgba(239,68,68,0.15)" }}
                >
                  <AlertTriangle className="w-5 h-5" style={{ color: "#f87171" }} />
                </div>
                <button
                  onClick={() => setDeleteConfirmDraw(null)}
                  className="p-1 rounded-lg"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-lg font-semibold mb-1" style={{ color: "#EEF3F0" }}>Delete Draw</h2>
              <p className="text-sm mb-3" style={{ color: "rgba(255,255,255,0.5)" }}>
                Are you sure you want to delete the{" "}
                <span style={{ color: "#EEF3F0", fontWeight: 600 }}>
                  {MONTHS[deleteConfirmDraw.month - 1]} {deleteConfirmDraw.year}
                </span>{" "}
                draw?
              </p>
              <div className="rounded-xl p-3 mb-5" style={{ backgroundColor: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
                <p className="text-xs" style={{ color: "#f87171" }}>
                  This will permanently delete the draw and any associated simulation data.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmDraw(null)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium"
                  style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.05)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteDraw}
                  disabled={deletingDraw}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
                  style={{ backgroundColor: "#dc2626", color: "#fff" }}
                  onMouseEnter={(e) => { if (!deletingDraw) (e.currentTarget as HTMLElement).style.backgroundColor = "#b91c1c"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#dc2626"; }}
                >
                  {deletingDraw ? "Deleting..." : "Delete Draw"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Draw Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-gray-900">Create New Draw</h2>
                <button onClick={() => setShowCreate(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                    <select
                      value={form.month}
                      onChange={(e) => setForm((f) => ({ ...f, month: Number(e.target.value) }))}
                      className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                      style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
                    >
                      {MONTHS.map((m, i) => (
                        <option key={m} value={i + 1} style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                    <input
                      type="number"
                      value={form.year}
                      onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Draw Logic</label>
                  <select
                    value={form.logicType}
                    onChange={(e) => setForm((f) => ({ ...f, logicType: e.target.value as "random" | "algorithmic" }))}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                    style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
                  >
                    <option value="random" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Random (Lottery Style)</option>
                    <option value="algorithmic" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Algorithmic (Score-Weighted)</option>
                  </select>
                  <p className="text-xs text-gray-400 mt-1">
                    Algorithmic mode weights draw numbers by most frequently played user scores.
                  </p>
                </div>
                {/* Info: auto-calculated prize pool */}
                <div className="rounded-xl p-3 bg-blue-50 border border-blue-100 text-xs text-blue-700">
                  <p className="font-semibold mb-0.5">Prize Pool is Auto-Calculated</p>
                  <p>Based on active subscribers × ₹499 × 50%. Jackpot carryover from previous draw (if no 5-match winner) is applied automatically.</p>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="flex-1 px-4 py-2 bg-[#1C3D2E] text-white rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 disabled:opacity-50"
                  >
                    {creating ? "Creating..." : "Create Draw"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
