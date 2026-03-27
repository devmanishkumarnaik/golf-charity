"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  CreditCard, Target, Heart, Trophy, ArrowRight, CheckCircle, AlertCircle, Clock, XCircle
} from "lucide-react";

interface DashboardData {
  subscription: {
    plan: string;
    status: string;
    endDate: string;
    renewalDate?: string;
  } | null;
  scores: { value: number; date: string }[];
  charity: { _id: string; name: string; category: string } | null;
  charityPercent: number;
  upcomingDraw: { month: number; year: number; prizePool: number } | null;
  winnings: { total: number; pending: number };
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export default function DashboardPage() {
  const { data: session } = useSession();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const [scoresRes, drawsRes, winnersRes, subRes] = await Promise.all([
          fetch("/api/scores"),
          fetch("/api/draws?limit=1"),
          fetch("/api/winners"),
          fetch("/api/subscriptions/me"),
        ]);

        const [scoresData, drawsData, winnersData, subData] = await Promise.all([
          scoresRes.json(),
          drawsRes.json(),
          winnersRes.json(),
          subRes.json(),
        ]);

        const totalWon = (winnersData.winners || []).reduce(
          (sum: number, w: { prizeAmount: number }) => sum + w.prizeAmount, 0
        );
        const pendingWon = (winnersData.winners || [])
          .filter((w: { paymentStatus: string }) => w.paymentStatus === "pending")
          .reduce((sum: number, w: { prizeAmount: number }) => sum + w.prizeAmount, 0);

        const nextDraw = drawsData.draws?.[0];

        setData({
          subscription: subData.subscription || null,
          scores: scoresData.scores || [],
          charity: subData.charity || null,
          charityPercent: subData.charityPercent ?? 10,
          upcomingDraw: nextDraw || null,
          winnings: { total: totalWon, pending: pendingWon },
        });
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const subStatus = data?.subscription?.status;
  const subLabel =
    subStatus === "active" ? "Active" :
    subStatus === "cancelled" ? "Cancelled" :
    subStatus === "lapsed" ? "Lapsed" :
    "No Plan";
  const subColor =
    subStatus === "active" ? "bg-green-50 text-green-600" :
    subStatus === "cancelled" ? "bg-red-50 text-red-500" :
    "bg-gray-100 text-gray-500";

  const stats = [
    {
      label: "Subscription",
      value: subLabel,
      icon: CreditCard,
      color: subColor,
      href: "/subscribe",
    },
    {
      label: "Scores Entered",
      value: data?.scores?.length || 0,
      icon: Target,
      color: "bg-forest-50 text-forest",
      href: "/dashboard/scores",
    },
    {
      label: "Charity %",
      value: `${data?.charityPercent || 10}%`,
      icon: Heart,
      color: "bg-red-50 text-red-500",
      href: "/dashboard/charity",
    },
    {
      label: "Total Winnings",
      value: `₹${(data?.winnings?.total || 0).toLocaleString("en-IN")}`,
      icon: Trophy,
      color: "bg-amber-50 text-amber-500",
      href: "/dashboard/winnings",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Subscription Status Banner */}
      {!loading && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
          {data?.subscription?.status === "active" ? (
            <div className="card p-4 flex items-center gap-3 border-green-500/20" style={{borderColor:"rgba(77,187,122,0.2)",background:"rgba(28,61,46,0.3)"}}>
              <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-green-400">Subscription Active</p>
                <p className="text-xs text-gray-400">
                  {data.subscription.plan === "yearly" ? "Yearly" : "Monthly"} plan · Renews {new Date(data.subscription.renewalDate || data.subscription.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              {data.charity && (
                <div className="ml-auto text-right hidden sm:block">
                  <p className="text-xs text-gray-400">Charity: <span className="text-gold font-medium">{data.charity.name}</span></p>
                  <p className="text-xs text-gray-500">{data.charityPercent}% contribution</p>
                </div>
              )}
            </div>
          ) : data?.subscription?.status === "cancelled" ? (
            <div className="card p-4 flex items-center gap-3" style={{borderColor:"rgba(239,68,68,0.2)",background:"rgba(239,68,68,0.08)"}}>
              <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-400">Subscription Cancelled</p>
                <p className="text-xs text-gray-400">Access until {new Date(data.subscription.endDate).toLocaleDateString("en-IN")}</p>
              </div>
              <Link href="/subscribe" className="ml-auto btn-primary text-xs px-4 py-2">Renew</Link>
            </div>
          ) : (
            <div className="card p-4 flex items-center gap-3" style={{borderColor:"rgba(245,158,11,0.2)",background:"rgba(245,158,11,0.08)"}}>
              <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-400">No Active Subscription</p>
                <p className="text-xs text-gray-400">Subscribe to participate in draws</p>
              </div>
              <Link href="/subscribe" className="ml-auto btn-primary text-xs px-4 py-2">Subscribe</Link>
            </div>
          )}
        </motion.div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, href }, idx) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
          >
            <Link href={href} className="card p-4 sm:p-5 flex items-center gap-3 sm:gap-4 hover:shadow-card-hover transition-shadow group">
              <div className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl ${color} flex items-center justify-center flex-shrink-0`}>
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-gray-500 truncate">{label}</p>
                <p className="font-bold text-gold text-base sm:text-lg truncate">{loading ? "—" : value}</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-500 ml-auto group-hover:text-gold transition-colors flex-shrink-0 hidden sm:block" />
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Latest Scores */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-serif font-bold text-gold">My Scores</h3>
            <Link href="/dashboard/scores" className="text-sm text-gold hover:text-gold-600 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : data?.scores?.length === 0 ? (
            <div className="text-center py-8">
              <Target className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-gray-500 text-sm">No scores yet</p>
              <Link href="/dashboard/scores" className="btn-primary mt-4 inline-block text-sm px-5 py-2">
                Enter Score
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {data?.scores?.slice(0, 5).map((score, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-forest text-white flex items-center justify-center font-bold text-sm">
                      {score.value}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-charcoal">Stableford Score</p>
                      <p className="text-xs text-gray-400">
                        {new Date(score.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  {i === 0 && <span className="text-xs bg-gold/10 text-gold font-semibold px-2 py-0.5 rounded-full">Latest</span>}
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Upcoming Draw + Winnings */}
        <div className="space-y-4">
          {/* Next Draw */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="card p-6">
            <h3 className="font-serif font-bold text-gold mb-4">Next Draw</h3>
            {data?.upcomingDraw ? (
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-forest flex flex-col items-center justify-center text-white">
                  <p className="text-xs font-semibold">{MONTHS[(data.upcomingDraw.month - 1)]}</p>
                  <p className="text-xl font-bold">{data.upcomingDraw.year.toString().slice(-2)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Prize Pool</p>
                  <p className="font-bold text-gold text-2xl">
                    ₹{data.upcomingDraw.prizePool.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {(data?.scores?.length || 0) >= 1 ? (
                      <span className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Eligible to participate
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-amber-500">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Enter scores to participate
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No upcoming draw scheduled</p>
            )}
          </motion.div>

          {/* Pending Winnings */}
          {(data?.winnings?.pending || 0) > 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              className="card p-6 bg-gradient-to-br from-gold/5 to-gold/10 border-gold/20"
            >
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-gold" />
                <h3 className="font-bold text-gold">Prize Pending</h3>
              </div>
              <p className="text-3xl font-bold text-gold">₹{data?.winnings.pending.toLocaleString("en-IN")}</p>
              <p className="text-xs text-gray-500 mt-1">Upload proof to claim</p>
              <Link href="/dashboard/winnings" className="btn-primary mt-4 inline-block text-sm px-5 py-2">
                Claim Prize
              </Link>
            </motion.div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="card p-6">
        <h3 className="font-serif font-bold text-gold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Add Score", href: "/dashboard/scores", icon: Target, color: "bg-forest-50 text-forest" },
            { label: "View Draws", href: "/dashboard/draws", icon: Trophy, color: "bg-amber-50 text-amber-500" },
            { label: "My Charity", href: "/dashboard/charity", icon: Heart, color: "bg-red-50 text-red-500" },
            { label: "Settings", href: "/dashboard/settings", icon: CreditCard, color: "bg-blue-50 text-blue-600" },
          ].map(({ label, href, icon: Icon, color }) => (
            <Link
              key={label}
              href={href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors text-center"
            >
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-medium text-gray-600">{label}</span>
            </Link>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
