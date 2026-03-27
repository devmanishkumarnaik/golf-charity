"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Trophy, Heart, Zap, CheckCircle, TrendingUp, Star } from "lucide-react";
import { useEffect, useState } from "react";

function AnimatedCounter({ target, prefix = "", suffix = "" }: { target: number; prefix?: string; suffix?: string }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / 60;
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 30);
    return () => clearInterval(timer);
  }, [target]);
  return <span>{prefix}{count.toLocaleString("en-IN")}{suffix}</span>;
}

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Subscribe",
    description: "Choose a monthly (₹499) or yearly (₹4,999) plan. Cancel anytime.",
    icon: Zap,
  },
  {
    step: "02",
    title: "Enter Scores",
    description: "Input your latest 5 Stableford scores (1–45). The system keeps your rolling best.",
    icon: TrendingUp,
  },
  {
    step: "03",
    title: "Win Prizes",
    description: "Monthly draws match your scores to winning numbers. Match 3, 4, or 5 to win.",
    icon: Trophy,
  },
  {
    step: "04",
    title: "Support Charity",
    description: "Min 10% of your subscription goes to a charity of your choice automatically.",
    icon: Heart,
  },
];

const PRIZE_TIERS = [
  { match: "5 Numbers", share: "40%", label: "Jackpot", rolls: true, color: "gold" },
  { match: "4 Numbers", share: "35%", label: "2nd Prize", rolls: false, color: "forest" },
  { match: "3 Numbers", share: "25%", label: "3rd Prize", rolls: false, color: "forest-600" },
];

export default function HomePage() {
  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center" style={{background:"linear-gradient(135deg,#0C1E17 0%,#080E0B 55%,#111A14 100%)"}}> 
        {/* Decorative orbs */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-gold/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-56 h-56 bg-forest-500/20 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20 relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/20 border border-gold/30 mb-6"
              >
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="text-gold text-sm font-semibold">Golf + Charity + Prizes</span>
              </motion.div>

              <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight">
                Play.{" "}
                <span className="text-gradient-gold">Win.</span>{" "}
                Give Back.
              </h1>
              <p className="mt-6 text-lg text-white/70 leading-relaxed max-w-xl">
                Subscribe to our platform, enter your golf scores in Stableford format, and participate in monthly prize draws — all while contributing to a charity you believe in.
              </p>

              <div className="flex flex-wrap gap-4 mt-10">
                <Link href="/subscribe" className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                  Start Your Journey
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link href="/draws" className="px-8 py-4 rounded-full border border-white/30 text-white font-semibold text-base hover:bg-white/10 transition-colors">
                  View Draws
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-white/10">
                {[
                  { value: 2500, label: "Subscribers", suffix: "+" },
                  { value: 48, label: "Charities", suffix: "" },
                  { value: 12, label: "Draws Run", suffix: "" },
                ].map(({ value, label, suffix }) => (
                  <div key={label}>
                    <p className="text-2xl sm:text-3xl font-bold text-gold">
                      <AnimatedCounter target={value} suffix={suffix} />
                    </p>
                    <p className="text-white/60 text-sm mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Prize Pool Widget */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="hidden xl:block"
            >
              <div className="relative">
                <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-3xl p-8">
                  <p className="text-white/60 text-sm uppercase tracking-widest mb-2">Current Jackpot</p>
                  <p className="font-serif text-5xl font-bold text-gold mb-1">
                    ₹<AnimatedCounter target={62250} />
                  </p>
                  <p className="text-white/50 text-sm mb-8">Rolls over if unclaimed</p>

                  <div className="space-y-4">
                    {PRIZE_TIERS.map((tier) => (
                      <div key={tier.match} className="flex items-center justify-between bg-white/5 rounded-xl p-4">
                        <div>
                          <p className="text-white font-semibold text-sm">{tier.match}</p>
                          <p className="text-white/50 text-xs">{tier.label}{tier.rolls ? " · Rolls Over" : ""}</p>
                        </div>
                        <span className="text-gold font-bold text-lg">{tier.share}</span>
                      </div>
                    ))}
                  </div>

                  <Link href="/subscribe" className="mt-6 w-full btn-primary text-center block text-sm">
                    Subscribe to Enter
                  </Link>
                </div>

                {/* Floating badge */}
                <motion.div
                  animate={{ y: [-5, 5, -5] }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute -top-4 -right-4 bg-gold text-forest-900 rounded-2xl px-4 py-2 text-sm font-bold shadow-glow"
                >
                  Next Draw: Monthly
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24" style={{backgroundColor:"#0F1712"}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-gold font-semibold uppercase tracking-widest text-sm mb-3">Simple Process</p>
              <h2 className="section-title">How It Works</h2>
              <p className="section-subtitle mx-auto">
                Four simple steps to participate in monthly draws and make a difference.
              </p>
            </motion.div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS.map(({ step, title, description, icon: Icon }, idx) => (
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="relative"
              >
                <div className="card p-6 h-full hover:-translate-y-1 transition-transform duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-forest flex items-center justify-center mb-5">
                    <Icon className="w-6 h-6 text-gold" />
                  </div>
                  <span className="text-xs font-bold text-gold/60 mb-2 block">{step}</span>
                  <h3 className="font-serif font-bold text-gold text-xl mb-3">{title}</h3>
                  <p className="text-sm leading-relaxed" style={{color:"#9DBBAE"}}>{description}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden lg:block absolute top-8 -right-4 text-gold/30 z-10">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize Pool Breakdown */}
      <section className="py-24 bg-forest-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-gold font-semibold uppercase tracking-widest text-sm mb-3">Prizes</p>
            <h2 className="font-serif text-4xl font-bold text-white">Monthly Prize Pool</h2>
            <p className="text-white/60 mt-3">A fixed portion of each subscription contributes to the prize pool.</p>
          </div>

          <div className="grid sm:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {PRIZE_TIERS.map((tier, idx) => (
              <motion.div
                key={tier.match}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={`rounded-2xl p-6 text-center ${idx === 0 ? "bg-gold text-forest-900 shadow-glow" : "bg-white/10 text-white"}`}
              >
                <p className="text-3xl sm:text-4xl font-bold mb-2">{tier.share}</p>
                <p className="font-serif text-base sm:text-lg font-semibold mb-1">{tier.label}</p>
                <p className="text-xs sm:text-sm opacity-80">{tier.match}</p>
                {tier.rolls && (
                  <span className="mt-3 inline-block bg-forest-900/20 text-xs font-semibold px-3 py-1 rounded-full">
                    Jackpot Rolls Over
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Charity Section */}
      <section className="py-24" style={{backgroundColor:"#080E0B"}}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <p className="text-gold font-semibold uppercase tracking-widest text-sm mb-3">Give Back</p>
              <h2 className="section-title">Support What Matters</h2>
              <p className="section-subtitle" style={{color:"#9DBBAE"}}>
                At least 10% of every subscription is donated to your selected charity. You can increase this at any time.
              </p>

              <ul className="mt-8 space-y-4">
                {[
                  "Choose from 48+ verified charities",
                  "Change your charity at any time",
                  "Increase your donation percentage",
                  "Make independent donations too",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3" style={{color:"#EEF3F0"}}>
                    <CheckCircle className="w-5 h-5 text-forest flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <Link href="/charities" className="btn-secondary mt-8 inline-flex items-center gap-2">
                Browse Charities
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { name: "Education Fund", amount: "₹1,24,500", category: "Education" },
                { name: "Health First", amount: "₹98,200", category: "Healthcare" },
                { name: "Green Earth", amount: "₹76,800", category: "Environment" },
                { name: "Sports For All", amount: "₹54,100", category: "Sports" },
              ].map((charity, idx) => (
                <motion.div
                  key={charity.name}
                  whileHover={{ scale: 1.03 }}
                  className="card p-5"
                >
                  <div className="w-10 h-10 rounded-full flex items-center justify-center mb-3" style={{backgroundColor:"rgba(28,61,46,0.4)"}}>
                    <Heart className="w-5 h-5 text-gold" />
                  </div>
                  <p className="font-semibold text-gold text-sm">{charity.name}</p>
                  <p className="text-xs mt-0.5" style={{color:"#7A9488"}}>{charity.category}</p>
                  <p className="text-gold font-bold text-lg mt-2">{charity.amount}</p>
                  <p className="text-xs" style={{color:"#7A9488"}}>raised</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden" style={{background:"linear-gradient(135deg,#0C1E17 0%,#080E0B 55%,#111A14 100%)"}}>
        <div className="absolute inset-0" style={{backgroundColor:"rgba(212,168,67,0.03)"}} />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-white mb-6">
              Ready to Make a Difference?
            </h2>
            <p className="text-white/70 text-lg mb-10">
              Join thousands of golfers who play for purpose. Subscribe today and start your journey.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/subscribe" className="btn-primary flex items-center gap-2 justify-center text-base px-10 py-4">
                Subscribe Now — ₹499/mo
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/auth/register" className="px-10 py-4 rounded-full border border-white/30 text-white font-semibold text-base hover:bg-white/10 transition-colors text-center">
                Create Free Account
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
