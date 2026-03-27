"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  LayoutDashboard, Target, Heart, Trophy, Gift, Settings, ChevronRight
} from "lucide-react";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/scores", label: "My Scores", icon: Target },
  { href: "/dashboard/charity", label: "My Charity", icon: Heart },
  { href: "/dashboard/draws", label: "Draws", icon: Trophy },
  { href: "/dashboard/winnings", label: "Winnings", icon: Gift },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen pt-16" style={{backgroundColor:"#080E0B"}}>
      <div className="max-w-7xl mx-auto px-3 sm:px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Header */}
        <div className="mb-4 sm:mb-8">
          <h1 className="font-serif text-xl sm:text-2xl font-bold text-gold">
            Welcome back, {session?.user?.name?.split(" ")[0]}
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your golf journey</p>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside className="hidden md:block w-56 flex-shrink-0">
            <nav className="card p-3 space-y-1 sticky top-24">
              {NAV.map(({ href, label, icon: Icon, exact }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive(href, exact)
                      ? "bg-forest text-white shadow-sm"
                      : "text-gray-400 hover:bg-white/5 hover:text-white/90"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                  {isActive(href, exact) && (
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  )}
                </Link>
              ))}
            </nav>
          </aside>

          {/* Mobile Nav */}
          <div className="md:hidden w-full mb-4 overflow-x-auto">
            <div className="flex gap-2 pb-2">
              {NAV.map(({ href, label, icon: Icon, exact }) => (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                    isActive(href, exact)
                      ? "bg-forest text-white"
                      : "border border-white/10 text-gray-400"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
            </div>
          </div>

          {/* Main Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
