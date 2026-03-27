"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Trophy, Calendar, Star, ArrowRight, Zap } from "lucide-react";
import toast from "react-hot-toast";

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: Record<string, unknown>) => void) => void;
    };
  }
}

const PLANS = [
  {
    id: "monthly",
    name: "Monthly",
    price: 499,
    period: "month",
    discount: null,
    icon: Calendar,
    features: [
      "Monthly draw entries",
      "All 5 score slots",
      "Charity of your choice",
      "10% charity contribution",
      "Cancel anytime",
    ],
  },
  {
    id: "yearly",
    name: "Yearly",
    price: 4999,
    period: "year",
    discount: "Save ₹989 (17%)",
    icon: Star,
    features: [
      "12 months of draws",
      "All 5 score slots",
      "Charity of your choice",
      "10% charity contribution",
      "Priority support",
    ],
    popular: true,
  },
];

export default function SubscribePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("yearly");
  const [loading, setLoading] = useState(false);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubscribe = async () => {
    if (!session) {
      router.push("/auth/login?redirect=/subscribe");
      return;
    }

    setLoading(true);
    try {
      // Create order
      const orderRes = await fetch("/api/subscriptions/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: selectedPlan }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        toast.error(orderData.error || "Failed to create order");
        return;
      }

      // Load Razorpay
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Payment gateway failed to load");
        return;
      }

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "GolfCharity Platform",
        description: `${selectedPlan.charAt(0).toUpperCase() + selectedPlan.slice(1)} Subscription`,
        order_id: orderData.orderId,
        prefill: {
          name: session.user.name,
          email: session.user.email,
        },
        theme: { color: "#B8963E" },
        handler: async (response: Record<string, unknown>) => {
          try {
            const verifyRes = await fetch("/api/subscriptions/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                subscriptionId: orderData.subscriptionId,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              toast.success("Subscription activated! Welcome to GolfCharity!");
              router.push("/dashboard");
            } else {
              toast.error(verifyData.error || "Payment verification failed");
            }
          } catch {
            toast.error("Payment verification failed");
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        toast.error("Payment failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4" style={{background:"linear-gradient(135deg,#0C1E17 0%,#080E0B 55%,#111A14 100%)"}}>
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/20 border border-gold/30 mb-6">
            <Zap className="w-4 h-4 text-gold fill-gold" />
            <span className="text-gold text-sm font-semibold">Start Your Journey</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white">
            Choose Your Plan
          </h1>
          <p className="text-white/60 mt-4 text-lg">
            Subscribe to enter monthly draws, track scores, and support charity
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 gap-6 mb-8">
          {PLANS.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => setSelectedPlan(plan.id as "monthly" | "yearly")}
              className={`relative cursor-pointer rounded-2xl p-7 border transition-all duration-300 ${
                selectedPlan === plan.id
                  ? "bg-dark-elevated border-gold shadow-glow"
                  : "bg-white/5 border-white/10 hover:border-white/30"
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gold text-forest-900 text-xs font-bold px-4 py-1 rounded-full">
                  Most Popular
                </span>
              )}

              <div className="flex items-center justify-between mb-5">
                <div>
                  <plan.icon className={`w-8 h-8 mb-2 ${selectedPlan === plan.id ? "text-gold" : "text-white/60"}`} />
                  <h3 className={`font-serif font-bold text-xl ${selectedPlan === plan.id ? "text-forest" : "text-white"}`}>
                    {plan.name}
                  </h3>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                  selectedPlan === plan.id ? "border-gold bg-gold" : "border-white/30"
                }`}>
                  {selectedPlan === plan.id && <Check className="w-3.5 h-3.5 text-forest-900" />}
                </div>
              </div>

              <div className="mb-5">
                <span className={`text-4xl font-bold ${selectedPlan === plan.id ? "text-forest" : "text-white"}`}>
                  ₹{plan.price.toLocaleString("en-IN")}
                </span>
                <span className={`text-sm ${selectedPlan === plan.id ? "text-gray-500" : "text-white/50"}`}>
                  /{plan.period}
                </span>
                {plan.discount && (
                  <p className="text-green-500 text-sm font-semibold mt-1">{plan.discount}</p>
                )}
              </div>

              <ul className="space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className={`flex items-center gap-2 text-sm ${selectedPlan === plan.id ? "text-gray-600" : "text-white/60"}`}>
                    <Check className={`w-4 h-4 flex-shrink-0 ${selectedPlan === plan.id ? "text-forest" : "text-gold/60"}`} />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onClick={handleSubscribe}
          disabled={loading}
          className="w-full btn-primary text-lg py-5 flex items-center justify-center gap-3"
        >
          {loading ? (
            <span className="w-6 h-6 border-2 border-forest-900/30 border-t-forest-900 rounded-full animate-spin" />
          ) : (
            <>
              <Trophy className="w-5 h-5" />
              Subscribe {selectedPlan === "monthly" ? "Monthly" : "Yearly"} — ₹{selectedPlan === "monthly" ? "499" : "4,999"}
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </motion.button>

        <p className="text-center text-white/40 text-xs mt-4">
          Secure payment via Razorpay · Cancel anytime · No hidden fees
        </p>
      </div>
    </div>
  );
}
