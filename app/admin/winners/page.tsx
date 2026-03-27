"use client";

import { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Trophy, CheckCircle, XCircle, CreditCard, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

interface Winner {
  _id: string;
  userId: { name: string; email: string } | null;
  drawId: { month: number; year: number } | null;
  matchType: 3 | 4 | 5;
  prizeAmount: number;
  proofUrl?: string;
  verificationStatus: "pending" | "approved" | "rejected";
  paymentStatus: "pending" | "paid";
  createdAt: string;
}

const MONTHS = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December",
];

const verifyStyle = (s: string) => {
  if (s === "approved") return "bg-green-100 text-green-700";
  if (s === "rejected") return "bg-red-100 text-red-700";
  return "bg-yellow-100 text-yellow-700";
};

const payStyle = (s: string) =>
  s === "paid" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500";

export default function AdminWinnersPage() {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterVerify, setFilterVerify] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [filterPay, setFilterPay] = useState<"all" | "pending" | "paid">("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchWinners = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/winners");
      const data = await res.json();
      setWinners(data.winners || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWinners();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateWinner = async (id: string, payload: Record<string, string>) => {
    setActionLoading(id + JSON.stringify(payload));
    try {
      const res = await fetch("/api/admin/winners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ winnerId: id, ...payload }),
      });
      if (res.ok) {
        toast.success("Winner updated");
        fetchWinners();
      } else {
        toast.error("Update failed");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = winners.filter((w) => {
    return (
      (filterVerify === "all" || w.verificationStatus === filterVerify) &&
      (filterPay === "all" || w.paymentStatus === filterPay)
    );
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>Winner Management</h1>
        <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>Verify proofs and mark winners as paid</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <select
            value={filterVerify}
            onChange={(e) => setFilterVerify(e.target.value as typeof filterVerify)}
            className="px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <option value="all" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>All Verification</option>
            <option value="pending" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Pending</option>
            <option value="approved" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Approved</option>
            <option value="rejected" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Rejected</option>
          </select>
          <select
            value={filterPay}
            onChange={(e) => setFilterPay(e.target.value as typeof filterPay)}
            className="px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <option value="all" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>All Payment</option>
            <option value="pending" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Payment Pending</option>
            <option value="paid" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Paid</option>
          </select>
          <span className="ml-auto text-sm text-gray-400 self-center">
            {filtered.length} of {winners.length} winners
          </span>
        </div>
      </div>

      {/* Winners List */}
      <div className="space-y-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-2xl animate-pulse border border-gray-100" />
          ))
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
            <Trophy className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400">No winners match the current filters</p>
          </div>
        ) : (
          filtered.map((winner, i) => (
            <motion.div
              key={winner._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5"
            >
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                      winner.matchType === 5 ? "bg-yellow-500" : winner.matchType === 4 ? "bg-blue-500" : "bg-gray-400"
                    }`}>
                      {winner.matchType}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800">
                        {winner.userId?.name || "Unknown User"}
                      </p>
                      <p className="text-xs text-gray-400">{winner.userId?.email}</p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${verifyStyle(winner.verificationStatus)}`}>
                        {winner.verificationStatus}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${payStyle(winner.paymentStatus)}`}>
                        {winner.paymentStatus}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span>
                      {winner.drawId
                        ? `${MONTHS[(winner.drawId.month || 1) - 1]} ${winner.drawId.year}`
                        : "—"}
                    </span>
                    <span className="font-semibold text-[#1C3D2E]">
                      ₹{winner.prizeAmount.toLocaleString("en-IN")}
                    </span>
                    <span className="text-xs text-gray-400">{winner.matchType}-number match</span>
                  </div>
                </div>

                {/* Proof */}
                {winner.proofUrl && (
                  <div className="flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                      <Image src={winner.proofUrl} alt="Proof" fill className="object-cover" />
                    </div>
                    <a
                      href={winner.proofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#B8963E] hover:underline flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3" /> View Full
                    </a>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-2 min-w-[160px]">
                  {winner.verificationStatus === "pending" && (
                    <div className="flex gap-2">
                      <button
                        disabled={!!actionLoading}
                        onClick={() => updateWinner(winner._id, { verificationStatus: "approved" })}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100 disabled:opacity-50"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        disabled={!!actionLoading}
                        onClick={() => updateWinner(winner._id, { verificationStatus: "rejected" })}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100 disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  )}
                  {winner.verificationStatus === "approved" && winner.paymentStatus === "pending" && (
                    <button
                      disabled={!!actionLoading}
                      onClick={() => updateWinner(winner._id, { paymentStatus: "paid" })}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-[#1C3D2E] text-white rounded-lg text-xs font-medium hover:bg-[#1C3D2E]/90 disabled:opacity-50"
                    >
                      <CreditCard className="w-3.5 h-3.5" /> Mark as Paid
                    </button>
                  )}
                  {winner.verificationStatus === "rejected" && (
                    <button
                      disabled={!!actionLoading}
                      onClick={() => updateWinner(winner._id, { verificationStatus: "pending" })}
                      className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-gray-100 text-gray-600 rounded-lg text-xs font-medium hover:bg-gray-200 disabled:opacity-50"
                    >
                      Reset to Pending
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
