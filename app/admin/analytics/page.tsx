"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  CreditCard,
  Heart,
  TrendingUp,
  Dices,
  Trophy,
  Calendar,
} from "lucide-react";

interface AnalyticsData {
  totalUsers: number;
  activeSubscriptions: number;
  monthlySubscriptions: number;
  yearlySubscriptions: number;
  totalRevenue: number;
  totalCharityDonated: number;
  totalDraws: number;
  publishedDraws: number;
  pendingWinners: number;
  totalWinnersPaid: number;
  totalPrizePool: number;
  totalPrizePaid: number;
  monthlyRevenue: { month: string; revenue: number }[];
  recentUsers: { name: string; email: string; createdAt: string }[];
}

const STAT_CARDS = [
  { key: "totalUsers", label: "Total Users", icon: Users, color: "from-blue-500 to-blue-600" },
  { key: "activeSubscriptions", label: "Active Subs", icon: CreditCard, color: "from-green-500 to-green-600" },
  { key: "totalRevenue", label: "Total Revenue", icon: TrendingUp, color: "from-[#B8963E] to-yellow-600", format: "currency" },
  { key: "totalCharityDonated", label: "Charity Donated", icon: Heart, color: "from-red-500 to-red-600", format: "currency" },
  { key: "totalPrizePool", label: "Total Prize Pool", icon: Trophy, color: "from-purple-500 to-purple-600", format: "currency" },
  { key: "totalPrizePaid", label: "Prize Paid Out", icon: Dices, color: "from-indigo-500 to-indigo-600", format: "currency" },
  { key: "totalDraws", label: "Total Draws", icon: Calendar, color: "from-slate-500 to-slate-600" },
  { key: "pendingWinners", label: "Pending Verification", icon: Trophy, color: "from-orange-400 to-orange-500" },
];

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const fmt = (val: number, format?: string) => {
    if (format === "currency") return `₹${val.toLocaleString("en-IN")}`;
    return val.toLocaleString("en-IN");
  };

  const maxRevenue = data?.monthlyRevenue?.reduce((m, r) => Math.max(m, r.revenue), 0) || 1;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>Analytics</h1>
        <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>Platform-wide stats and performance insights</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map(({ key, label, icon: Icon, color, format }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`bg-gradient-to-br ${color} rounded-2xl p-5 text-white`}
          >
            <div className="flex items-center justify-between mb-3">
              <Icon className="w-5 h-5 opacity-80" />
              <span className="text-xs opacity-70">All time</span>
            </div>
            {loading ? (
              <div className="h-8 w-20 bg-white/20 rounded animate-pulse" />
            ) : (
              <p className="text-2xl font-bold">
                {fmt(data?.[key as keyof AnalyticsData] as number ?? 0, format)}
              </p>
            )}
            <p className="text-sm opacity-80 mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription Breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
        >
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#1C3D2E]" />
            Subscription Breakdown
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-4">
              {[
                { label: "Monthly (₹499/mo)", key: "monthlySubscriptions", color: "bg-blue-500" },
                { label: "Yearly (₹4,999/yr)", key: "yearlySubscriptions", color: "bg-green-500" },
              ].map(({ label, key, color }) => {
                const val = (data?.[key as keyof AnalyticsData] as number) ?? 0;
                const total = (data?.activeSubscriptions ?? 1) || 1;
                const pct = Math.round((val / total) * 100);
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-600">{label}</span>
                      <span className="font-medium text-gray-800">{val} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${color} rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: 0.4 }}
                      />
                    </div>
                  </div>
                );
              })}
              <div className="pt-2 border-t border-gray-50">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Active subscriptions</span>
                  <span className="font-semibold text-gray-800">{data?.activeSubscriptions ?? 0}</span>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Draw Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6"
        >
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Dices className="w-4 h-4 text-[#1C3D2E]" />
            Draw & Winner Stats
          </h2>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-gray-100 rounded animate-pulse" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { label: "Total Draws Created", val: data?.totalDraws ?? 0 },
                { label: "Published Draws", val: data?.publishedDraws ?? 0 },
                { label: "Total Prize Pool", val: `₹${(data?.totalPrizePool ?? 0).toLocaleString("en-IN")}`, highlight: true },
                { label: "Prize Paid Out", val: `₹${(data?.totalPrizePaid ?? 0).toLocaleString("en-IN")}`, highlight: true },
                { label: "Winners Paid", val: data?.totalWinnersPaid ?? 0 },
                { label: "Pending Verification", val: data?.pendingWinners ?? 0 },
                {
                  label: "Charity Distributed",
                  val: `₹${(data?.totalCharityDonated ?? 0).toLocaleString("en-IN")}`,
                  highlight: true,
                },
              ].map(({ label, val, highlight }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <span className="text-sm text-gray-600">{label}</span>
                  <span className={`text-sm font-semibold ${highlight ? "text-[#B8963E]" : "text-gray-800"}`}>
                    {val}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Monthly Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 lg:col-span-2"
        >
          <h2 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1C3D2E]" />
            Monthly Revenue Trend
          </h2>
          {loading ? (
            <div className="h-40 bg-gray-50 rounded-xl animate-pulse" />
          ) : !data?.monthlyRevenue?.length ? (
            <div className="h-40 flex items-center justify-center text-gray-400 text-sm">
              No revenue data available
            </div>
          ) : (
            <div className="flex items-end gap-2 h-40">
              {data.monthlyRevenue.map((r, i) => {
                const pct = (r.revenue / maxRevenue) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs text-gray-400 font-medium">
                      {r.revenue > 0 ? `₹${(r.revenue / 1000).toFixed(0)}k` : ""}
                    </span>
                    <motion.div
                      className="w-full bg-[#1C3D2E] rounded-t-md"
                      style={{ height: `${Math.max(pct, 2)}%` }}
                      initial={{ height: 0 }}
                      animate={{ height: `${Math.max(pct, 2)}%` }}
                      transition={{ duration: 0.6, delay: i * 0.05 }}
                    />
                    <span className="text-[10px] text-gray-400 rotate-45 origin-left translate-y-2">
                      {r.month}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
