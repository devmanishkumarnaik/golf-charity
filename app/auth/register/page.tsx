"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Trophy, Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, Heart, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import CharityCard from "@/components/shared/CharityCard";

interface Charity {
  _id: string;
  name: string;
  description: string;
  images: string[];
  logo?: string;
  featured: boolean;
  category: string;
  totalDonationsReceived: number;
  supportersCount: number;
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "", phone: "",
  });
  const [selectedCharityId, setSelectedCharityId] = useState<string>("");
  const [charities, setCharities] = useState<Charity[]>([]);
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [charityLoading, setCharityLoading] = useState(false);

  useEffect(() => {
    if (step === 2) {
      setCharityLoading(true);
      fetch("/api/charities?limit=6")
        .then((r) => r.json())
        .then((d) => setCharities(d.charities || []))
        .finally(() => setCharityLoading(false));
    }
  }, [step]);

  const handleStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, charityId: selectedCharityId }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Registration failed");
        return;
      }

      toast.success("Account created! Signing you in...");

      const signInRes = await signIn("credentials", {
        email: form.email,
        password: form.password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/auth/login");
      } else {
        router.push("/subscribe");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16 pb-12" style={{background:"linear-gradient(135deg,#0C1E17 0%,#080E0B 55%,#111A14 100%)"}}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gold flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-forest-900" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-white">Join GolfCharity</h1>
          <p className="text-white/60 mt-2 text-sm">
            {step === 1 ? "Create your account" : "Choose a charity to support"}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-3 mb-8 justify-center">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                s === step ? "bg-gold text-forest-900" : s < step ? "bg-forest-500 text-white" : "bg-white/10 text-white/40"
              }`}>
                {s}
              </div>
              {s < 2 && <div className={`w-12 h-0.5 ${step > s ? "bg-gold" : "bg-white/10"}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-8">
          {step === 1 ? (
            <form onSubmit={handleStep1} className="space-y-5">
              <div>
                <label className="label text-white/80">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    required
                    className="input bg-white/10 border-white/20 text-white placeholder-white/30 pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label text-white/80">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    required
                    className="input bg-white/10 border-white/20 text-white placeholder-white/30 pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label text-white/80">Phone (optional)</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 XXXXXXXXXX"
                    className="input bg-white/10 border-white/20 text-white placeholder-white/30 pl-10"
                  />
                </div>
              </div>
              <div>
                <label className="label text-white/80">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Min. 6 characters"
                    required
                    className="input bg-white/10 border-white/20 text-white placeholder-white/30 pl-10 pr-10"
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
                    {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="label text-white/80">Confirm Password</label>
                <div className="relative">
                  <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input
                    type={showConfirmPass ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    placeholder="Re-enter your password"
                    required
                    className={`input bg-white/10 border-white/20 text-white placeholder-white/30 pl-10 pr-10 ${
                      form.confirmPassword && form.password !== form.confirmPassword
                        ? "border-red-400/60 focus:border-red-400/80"
                        : form.confirmPassword && form.password === form.confirmPassword
                        ? "border-green-400/60"
                        : ""
                    }`}
                  />
                  <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
                    {showConfirmPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {form.confirmPassword && form.password !== form.confirmPassword && (
                  <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                )}
                {form.confirmPassword && form.password === form.confirmPassword && (
                  <p className="text-green-400 text-xs mt-1">Passwords match ✓</p>
                )}
              </div>
              <button type="submit" className="w-full btn-primary py-3.5 flex items-center justify-center gap-2">
                Continue <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-5">
                <Heart className="w-5 h-5 text-red-400" />
                <p className="text-white/80 text-sm">Select a charity (optional — you can change later)</p>
              </div>
              {charityLoading ? (
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-32 bg-white/10 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
                  {charities.map((c) => (
                    <div
                      key={c._id}
                      onClick={() => setSelectedCharityId(selectedCharityId === c._id ? "" : c._id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all ${
                        selectedCharityId === c._id
                          ? "border-gold bg-gold/10"
                          : "border-white/10 hover:border-white/30"
                      }`}
                    >
                      <p className="text-white text-sm font-semibold line-clamp-1">{c.name}</p>
                      <p className="text-white/40 text-xs mt-0.5">{c.category}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="flex-1 btn-ghost border border-white/20 text-white hover:bg-white/10">
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="flex-2 btn-primary flex items-center justify-center gap-2 flex-1"
                >
                  {loading ? (
                    <span className="w-5 h-5 border-2 border-forest-900/30 border-t-forest-900 rounded-full animate-spin" />
                  ) : (
                    "Create Account"
                  )}
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-white/50 text-sm mt-6">
            Already have an account?{" "}
            <Link href="/auth/login" className="text-gold font-semibold hover:text-gold-400">
              Sign in
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
