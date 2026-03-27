"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle } from "lucide-react";

interface SubscriptionGateProps {
  children: React.ReactNode;
  message?: string;
}

export default function SubscriptionGate({ children, message }: SubscriptionGateProps) {
  const [status, setStatus] = useState<"loading" | "active" | "inactive">("loading");

  useEffect(() => {
    fetch("/api/subscriptions/me")
      .then((r) => r.json())
      .then((d) => {
        const sub = d.subscription;
        if (sub && sub.status === "active") {
          setStatus("active");
        } else {
          setStatus("inactive");
        }
      })
      .catch(() => setStatus("inactive"));
  }, []);

  if (status === "loading") {
    return (
      <div className="card p-12 flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-forest/30 border-t-forest rounded-full animate-spin" />
      </div>
    );
  }

  if (status === "inactive") {
    return (
      <div className="card p-10 text-center">
        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-7 h-7 text-amber-500" />
        </div>
        <h3 className="font-bold text-gold text-lg mb-2">Subscription Required</h3>
        <p className="text-gray-400 text-sm mb-6 max-w-xs mx-auto">
          {message || "You need an active subscription to access this feature."}
        </p>
        <Link href="/subscribe" className="btn-primary px-8 py-3 inline-block">
          Subscribe Now
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
