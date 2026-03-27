"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Upload, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import { DrawNumbers } from "@/components/shared/DrawCard";
import Modal from "@/components/shared/Modal";
import SubscriptionGate from "@/components/shared/SubscriptionGate";

interface Winner {
  _id: string;
  matchType: 3 | 4 | 5;
  prizeAmount: number;
  proofUrl?: string;
  verificationStatus: "pending" | "approved" | "rejected";
  paymentStatus: "pending" | "paid";
  userScores: number[];
  drawNumbers: number[];
  matchedNumbers: number[];
  drawId: { month: number; year: number; numbers: number[] };
  createdAt: string;
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function WinningsPage() {
  const [winners, setWinners] = useState<Winner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch("/api/winners")
      .then((r) => r.json())
      .then((d) => setWinners(d.winners || []))
      .finally(() => setLoading(false));
  }, []);

  const handleProofUpload = async (winnerId: string, file: File) => {
    setUploading(true);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        const res = await fetch(`/api/winners/${winnerId}/proof`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageData: base64 }),
        });
        const data = await res.json();
        if (res.ok) {
          toast.success("Proof uploaded! Admin will review shortly.");
          setWinners((prev) =>
            prev.map((w) => (w._id === winnerId ? { ...w, proofUrl: data.proofUrl } : w))
          );
          setUploadModal(null);
        } else {
          toast.error(data.error || "Upload failed");
        }
        setUploading(false);
      };
    } catch {
      toast.error("Upload failed");
      setUploading(false);
    }
  };

  const statusConfig = {
    pending: { icon: Clock, color: "text-amber-500 bg-amber-50", label: "Pending Review" },
    approved: { icon: CheckCircle, color: "text-green-600 bg-green-50", label: "Approved" },
    rejected: { icon: XCircle, color: "text-red-500 bg-red-50", label: "Rejected" },
  };

  return (
    <SubscriptionGate message="Active subscription required to view your winnings.">
    <div className="space-y-6">
      <div className="card p-6">
        <h2 className="font-serif text-xl font-bold text-gold mb-1">My Winnings</h2>
        <p className="text-gray-500 text-sm">Upload score proof to claim your prizes.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-white rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : winners.length === 0 ? (
        <div className="card p-12 text-center">
          <Trophy className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500">No winnings yet. Keep entering scores and participating in draws!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {winners.map((winner, idx) => {
            const status = statusConfig[winner.verificationStatus];
            const StatusIcon = status.icon;
            const draw = winner.drawId;
            return (
              <motion.div
                key={winner._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="card p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Prize Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        winner.matchType === 5 ? "bg-gold text-forest-900" : "bg-forest text-white"
                      }`}>
                        <Trophy className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-gold">{winner.matchType}-Number Match</p>
                        <p className="text-xs text-gray-500">
                          {draw ? `${MONTHS[draw.month - 1]} ${draw.year}` : "Draw"}
                        </p>
                      </div>
                      <span className="text-2xl font-bold text-gold ml-auto sm:ml-0">
                        ₹{winner.prizeAmount.toLocaleString("en-IN")}
                      </span>
                    </div>

                    {/* Draw Numbers */}
                    {draw?.numbers?.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs text-gray-400 mb-2">Draw numbers (your matches highlighted)</p>
                        <DrawNumbers
                          numbers={draw.numbers}
                          userScores={winner.matchedNumbers}
                          size="sm"
                        />
                      </div>
                    )}
                  </div>

                  {/* Status & Actions */}
                  <div className="flex flex-col gap-3 sm:w-48">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${status.color}`}>
                      <StatusIcon className="w-4 h-4" />
                      <span className="text-sm font-semibold">{status.label}</span>
                    </div>

                    <div className={`text-xs font-semibold px-3 py-1.5 rounded-xl ${
                      winner.paymentStatus === "paid" ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"
                    }`}>
                      Payment: {winner.paymentStatus === "paid" ? "Paid" : "Pending"}
                    </div>

                    {winner.verificationStatus === "pending" && !winner.proofUrl && (
                      <button
                        onClick={() => setUploadModal(winner._id)}
                        className="btn-primary text-sm py-2 flex items-center justify-center gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Upload Proof
                      </button>
                    )}

                    {winner.proofUrl && (
                      <a
                        href={winner.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-forest hover:underline text-center"
                      >
                        View Proof
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <Modal isOpen={!!uploadModal} onClose={() => setUploadModal(null)} title="Upload Score Proof">
        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-amber-50 rounded-xl p-4">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-700">
              Upload a screenshot of your scores from your golf platform showing the scores that match the draw numbers.
            </p>
          </div>
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-8 cursor-pointer hover:border-forest/40 transition-colors">
            <Upload className="w-8 h-8 text-gray-400 mb-3" />
            <p className="text-sm font-medium text-gray-600">Click to upload</p>
            <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</p>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file && uploadModal) {
                  handleProofUpload(uploadModal, file);
                }
              }}
            />
            {uploading && (
              <div className="mt-3 flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-forest/30 border-t-forest rounded-full animate-spin" />
                <span className="text-sm text-forest">Uploading...</span>
              </div>
            )}
          </label>
        </div>
      </Modal>
    </div>
    </SubscriptionGate>
  );
}
