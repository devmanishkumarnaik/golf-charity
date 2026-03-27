"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { motion } from "framer-motion";
import { Shield, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNotAdmin = searchParams.get("error") === "NotAdmin";
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(isNotAdmin ? "Access denied. Admin role required." : "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid admin credentials. Please try again.");
        setLoading(false);
        return;
      }

      // Verify the signed-in user is actually admin
      const meRes = await fetch("/api/auth/session");
      const session = await meRes.json();

      if (session?.user?.role !== "admin") {
        setError("Access denied. This portal is for admins only.");
        setLoading(false);
        return;
      }

      toast.success("Welcome, Admin!");
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: "linear-gradient(135deg,#060D09 0%,#080E0B 50%,#0A1510 100%)" }}
    >
      {/* Background grid pattern */}
      <div
        className="absolute inset-0 opacity-5 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(212,168,67,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(212,168,67,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: "linear-gradient(135deg,#D4A843,#B8963E)", boxShadow: "0 0 40px rgba(212,168,67,0.4)" }}
          >
            <Shield className="w-8 h-8 text-[#0C1E17]" />
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "#EEF3F0" }}>Admin Portal</h1>
          <p className="mt-2 text-sm" style={{ color: "#7A9488" }}>
            Restricted access — authorised personnel only
          </p>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            backgroundColor: "#0F1712",
            border: "1px solid rgba(212,168,67,0.15)",
            boxShadow: "0 8px 48px rgba(0,0,0,0.7), 0 0 0 1px rgba(212,168,67,0.05)",
          }}
        >
          {/* Error banner */}
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="flex items-start gap-3 rounded-xl px-4 py-3 mb-5"
              style={{ backgroundColor: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)" }}
            >
              <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="label">Admin Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: "rgba(255,255,255,0.3)" }} />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@example.com"
                  required
                  className="input pl-10"
                  style={{ backgroundColor: "#141C18", borderColor: "rgba(212,168,67,0.15)" }}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: "rgba(255,255,255,0.3)" }} />
                <input
                  type={showPass ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Enter your password"
                  required
                  className="input pl-10 pr-10"
                  style={{ backgroundColor: "#141C18", borderColor: "rgba(212,168,67,0.15)" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "rgba(255,255,255,0.35)" }}
                >
                  {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 flex items-center justify-center gap-3 text-base"
            >
              {loading ? (
                <span className="w-5 h-5 border-2 border-[#0C1E17]/30 border-t-[#0C1E17] rounded-full animate-spin" />
              ) : (
                <>
                  <Shield className="w-5 h-5" />
                  Enter Admin Panel
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="text-center text-xs mt-6" style={{ color: "#3D5A4E" }}>
            Not an admin?{" "}
            <Link href="/" className="text-gold hover:underline transition-colors">
              Go to main site
            </Link>
          </p>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center gap-2 mt-6">
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          <p className="text-xs" style={{ color: "#3D5A4E" }}>Secured connection · Golf Charity Admin</p>
        </div>
      </motion.div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{background:"#060D09"}}>
        <div className="w-10 h-10 border-2 border-gold/30 border-t-gold rounded-full animate-spin" />
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  );
}
