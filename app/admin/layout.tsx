"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Dices,
  Heart,
  Trophy,
  BarChart3,
  LogOut,
  Shield,
  ChevronRight,
  Menu,
  X,
  AlertTriangle,
} from "lucide-react";

const navItems = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/draws", label: "Draws", icon: Dices },
  { href: "/admin/charities", label: "Charities", icon: Heart },
  { href: "/admin/winners", label: "Winners", icon: Trophy },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);

  // Render login page without sidebar
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const closeSidebar = () => setSidebarOpen(false);

  const current = navItems.find((n) =>
    n.exact ? pathname === n.href : pathname.startsWith(n.href)
  );

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#080E0B" }}>
      {/* Mobile overlay backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={closeSidebar}
          />
        )}
      </AnimatePresence>

      {/* Sidebar — fixed overlay on mobile, sticky in-flow on desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 flex flex-col flex-shrink-0 transition-transform duration-300 ease-in-out md:sticky md:top-0 md:z-auto md:translate-x-0 md:h-screen ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ backgroundColor: "#0A110D", borderRight: "1px solid rgba(255,255,255,0.07)", overflowY: "auto" }}
      >
        {/* Brand */}
        <div className="px-5 py-5 flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: "linear-gradient(135deg,#D4A843,#B8963E)" }}
              >
                <Shield className="w-5 h-5 text-[#0C1E17]" />
              </div>
              <div>
                <p className="font-bold text-sm" style={{ color: "#EEF3F0" }}>Golf Charity</p>
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Admin Panel</p>
              </div>
            </div>
            {/* Close button — mobile only */}
            <button
              className="md:hidden p-1.5 rounded-lg"
              style={{ color: "rgba(255,255,255,0.5)" }}
              onClick={closeSidebar}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Admin info */}
        {session?.user && (
          <div className="px-5 py-3 flex-shrink-0" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                style={{ background: "rgba(212,168,67,0.2)", color: "#D4A843" }}
              >
                {session.user.name?.charAt(0).toUpperCase() || "A"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: "#EEF3F0" }}>
                  {session.user.name || "Admin"}
                </p>
                <p className="text-[10px] truncate" style={{ color: "rgba(255,255,255,0.35)" }}>
                  {session.user.email}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                onClick={closeSidebar}
                className="flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-xl text-sm font-medium transition-all"
                style={
                  active
                    ? { backgroundColor: "#D4A843", color: "#0C1E17" }
                    : { color: "rgba(255,255,255,0.65)" }
                }
                onMouseEnter={(e) => {
                  if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.06)";
                }}
                onMouseLeave={(e) => {
                  if (!active) (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                }}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* Sign Out */}
        <div className="px-3 py-4 flex-shrink-0" style={{ borderTop: "1px solid rgba(255,255,255,0.07)" }}>
          <button
            onClick={() => setShowSignOutConfirm(true)}
            className="flex items-center gap-3 px-3 py-3 md:py-2.5 rounded-xl text-sm font-medium w-full transition-all"
            style={{ color: "rgba(255,255,255,0.55)" }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(239,68,68,0.1)";
              (e.currentTarget as HTMLElement).style.color = "#f87171";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
              (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.55)";
            }}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto min-w-0">
        {/* Top bar */}
        <div
          className="px-4 sm:px-6 md:px-8 py-3 md:py-4 flex items-center justify-between sticky top-0 z-10"
          style={{
            backgroundColor: "#080E0B",
            borderBottom: "1px solid rgba(255,255,255,0.05)",
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Hamburger — mobile only */}
            <button
              className="md:hidden p-1.5 rounded-lg flex-shrink-0 transition-colors"
              style={{ color: "rgba(255,255,255,0.6)" }}
              onClick={() => setSidebarOpen(true)}
              onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.06)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-semibold truncate" style={{ color: "#EEF3F0" }}>
                {current?.label || "Admin"}
              </h2>
              <p className="text-xs hidden sm:block" style={{ color: "rgba(255,255,255,0.35)" }}>
                Golf Charity Admin Panel
              </p>
            </div>
          </div>
          <div
            className="flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg flex-shrink-0"
            style={{ background: "rgba(212,168,67,0.1)", border: "1px solid rgba(212,168,67,0.2)" }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span className="text-xs font-medium" style={{ color: "#D4A843" }}>Admin</span>
          </div>
        </div>

        {/* Page content */}
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="p-4 sm:p-6 md:p-8"
        >
          {children}
        </motion.div>
      </main>

      {/* Sign Out Confirm Modal */}
      <AnimatePresence>
        {showSignOutConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0,0,0,0.7)" }}
            onClick={(e) => e.target === e.currentTarget && setShowSignOutConfirm(false)}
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
                  className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: "rgba(239,68,68,0.15)" }}
                >
                  <AlertTriangle className="w-5 h-5" style={{ color: "#f87171" }} />
                </div>
                <button
                  onClick={() => setShowSignOutConfirm(false)}
                  className="p-1 rounded-lg"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <h2 className="text-lg font-semibold mb-1" style={{ color: "#EEF3F0" }}>Sign Out</h2>
              <p className="text-sm mb-6" style={{ color: "rgba(255,255,255,0.5)" }}>
                Are you sure you want to sign out of the admin panel?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSignOutConfirm(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.7)" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(255,255,255,0.05)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors"
                  style={{ backgroundColor: "#dc2626", color: "#fff" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#b91c1c"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "#dc2626"; }}
                >
                  Sign Out
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
