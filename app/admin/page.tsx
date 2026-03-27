"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  CreditCard,
  Heart,
  Dices,
  TrendingUp,
  Trophy,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

interface AnalyticsData {
  totalUsers: number;
  activeSubscriptions: number;
  totalRevenue: number;
  totalCharityDonated: number;
  totalDraws: number;
  publishedDraws: number;
  pendingWinners: number;
  recentUsers: { name: string; email: string; createdAt: string }[];
}

const statCards = [
  {
    key: "totalUsers",
    label: "Total Users",
    icon: Users,
    color: "bg-blue-500",
    href: "/admin/users",
  },
  {
    key: "activeSubscriptions",
    label: "Active Subscriptions",
    icon: CreditCard,
    color: "bg-green-500",
    href: "/admin/users",
  },
  {
    key: "totalRevenue",
    label: "Total Revenue",
    icon: TrendingUp,
    color: "bg-[#B8963E]",
    format: "currency",
    href: "/admin/analytics",
  },
  {
    key: "totalCharityDonated",
    label: "Charity Donated",
    icon: Heart,
    color: "bg-red-500",
    format: "currency",
    href: "/admin/analytics",
  },
  {
    key: "totalDraws",
    label: "Total Draws",
    icon: Dices,
    color: "bg-purple-500",
    href: "/admin/draws",
  },
  {
    key: "pendingWinners",
    label: "Pending Winners",
    icon: Trophy,
    color: "bg-yellow-500",
    href: "/admin/winners",
  },
];

export default function AdminPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const formatValue = (key: string, format?: string) => {
    if (!data) return "—";
    const raw = data[key as keyof AnalyticsData];
    if (typeof raw !== "number") return String(raw);
    if (format === "currency") return `₹${raw.toLocaleString("en-IN")}`;
    return raw.toLocaleString("en-IN");
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>Admin Overview</h1>
        <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>Platform summary and key metrics</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-10">
        {statCards.map(({ key, label, icon: Icon, color, format, href }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={href}>
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer group">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className={`p-2 sm:p-2.5 rounded-xl ${color}`}>
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </div>
                {loading ? (
                  <div className="h-7 w-20 bg-gray-100 rounded animate-pulse" />
                ) : (
                  <p className="text-xl sm:text-2xl font-bold text-gray-900 truncate">
                    {formatValue(key, format)}
                  </p>
                )}
                <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate">{label}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Users */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Users</h2>
            <Link href="/admin/users" className="text-sm text-[#B8963E] hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-10 bg-gray-50 rounded animate-pulse" />
              ))}
            </div>
          ) : data?.recentUsers?.length ? (
            <div className="space-y-3">
              {data.recentUsers.slice(0, 5).map((u, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{u.name}</p>
                    <p className="text-xs text-gray-400">{u.email}</p>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No users yet</p>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link
              href="/admin/draws"
              className="flex items-center gap-3 p-3 bg-[#1C3D2E]/5 rounded-xl hover:bg-[#1C3D2E]/10 transition-colors"
            >
              <Dices className="w-5 h-5 text-[#1C3D2E]" />
              <div>
                <p className="text-sm font-medium text-gray-800">Create New Draw</p>
                <p className="text-xs text-gray-500">Set up monthly lottery draw</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
            </Link>
            <Link
              href="/admin/charities"
              className="flex items-center gap-3 p-3 bg-[#1C3D2E]/5 rounded-xl hover:bg-[#1C3D2E]/10 transition-colors"
            >
              <Heart className="w-5 h-5 text-[#1C3D2E]" />
              <div>
                <p className="text-sm font-medium text-gray-800">Add Charity</p>
                <p className="text-xs text-gray-500">Register a new charity partner</p>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
            </Link>
            <Link
              href="/admin/winners"
              className="flex items-center gap-3 p-3 rounded-xl transition-colors"
              style={{ backgroundColor: "rgba(212,168,67,0.12)", border: "1px solid rgba(212,168,67,0.2)" }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(212,168,67,0.2)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(212,168,67,0.12)"; }}
            >
              <Trophy className="w-5 h-5" style={{ color: "#D4A843" }} />
              <div>
                <p className="text-sm font-medium" style={{ color: "#EEF3F0" }}>Verify Winners</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>
                  {data?.pendingWinners ?? 0} pending verification
                </p>
              </div>
              <ArrowRight className="w-4 h-4 ml-auto" style={{ color: "rgba(255,255,255,0.4)" }} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
