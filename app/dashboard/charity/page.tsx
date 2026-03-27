"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Search, Sliders, CheckCircle } from "lucide-react";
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

interface UserCharity {
  charityId: string | null;
  charityPercent: number;
  charityName?: string;
}

export default function CharityPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [userCharity, setUserCharity] = useState<UserCharity>({ charityId: null, charityPercent: 10 });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [donationAmount, setDonationAmount] = useState("");
  const [donating, setDonating] = useState(false);

  useEffect(() => {
    async function load() {
      const [charitiesRes, userSubRes] = await Promise.all([
        fetch("/api/charities?limit=12"),
        fetch("/api/subscriptions/me"),
      ]);
      const [charitiesData, subData] = await Promise.all([
        charitiesRes.json(),
        userSubRes.json(),
      ]);
      setCharities(charitiesData.charities || []);
      if (subData.charity) {
        setUserCharity({
          charityId: subData.charity._id,
          charityPercent: subData.charityPercent ?? 10,
          charityName: subData.charity.name,
        });
      } else {
        setUserCharity((prev) => ({ ...prev, charityPercent: subData.charityPercent ?? 10 }));
      }
      setLoading(false);
    }
    load();
  }, []);

  const handleSaveCharity = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/user/charity", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          charityId: userCharity.charityId,
          charityPercent: userCharity.charityPercent,
        }),
      });
      if (res.ok) {
        toast.success("Charity preferences saved!");
      } else {
        toast.error("Failed to save");
      }
    } finally {
      setSaving(false);
    }
  };

  const filteredCharities = charities.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Current Charity Card */}
      <div className="card p-6">
        <div className="flex items-center gap-3 mb-4">
          <Heart className="w-5 h-5 text-red-400" />
          <h2 className="font-serif font-bold text-gold">My Charity</h2>
        </div>

        {userCharity.charityId ? (
          <div className="bg-forest-50 rounded-xl p-4 mb-4">
            <p className="font-semibold text-gold">
              {charities.find((c) => c._id === userCharity.charityId)?.name || "Selected Charity"}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {userCharity.charityPercent}% of your subscription goes here
            </p>
          </div>
        ) : (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-amber-700 text-sm font-medium">No charity selected yet. Choose one below.</p>
          </div>
        )}

        {/* Contribution Slider */}
        <div>
          <label className="label">
            Contribution Percentage: <span className="text-gold font-bold">{userCharity.charityPercent}%</span>
            <span className="text-xs text-gray-400 ml-2">(min 10%)</span>
          </label>
          <input
            type="range"
            min="10"
            max="100"
            step="5"
            value={userCharity.charityPercent}
            onChange={(e) => setUserCharity({ ...userCharity, charityPercent: Number(e.target.value) })}
            className="w-full accent-gold mt-2"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>10% (min)</span>
            <span>100%</span>
          </div>
        </div>

        <button
          onClick={handleSaveCharity}
          disabled={saving || !userCharity.charityId}
          className="btn-primary mt-4 px-6 py-2.5 text-sm flex items-center gap-2"
        >
          {saving ? (
            <span className="w-4 h-4 border-2 border-forest-900/30 border-t-forest-900 rounded-full animate-spin" />
          ) : (
            <><CheckCircle className="w-4 h-4" /> Save Preferences</>
          )}
        </button>
      </div>

      {/* Select Charity */}
      <div className="card p-6">
        <h3 className="font-serif font-bold text-gold mb-4">Choose a Charity</h3>

        <div className="relative mb-5">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search charities..."
            className="input pl-10"
          />
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-52 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCharities.map((charity) => (
              <CharityCard
                key={charity._id}
                charity={charity}
                selected={userCharity.charityId === charity._id}
                onSelect={() => setUserCharity({ ...userCharity, charityId: charity._id })}
                selectable
              />
            ))}
          </div>
        )}
      </div>

      {/* Independent Donation */}
      <div className="card p-6">
        <h3 className="font-serif font-bold text-gold mb-2">Make an Independent Donation</h3>
        <p className="text-sm text-gray-500 mb-4">Donate directly to your charity, separate from your subscription.</p>
        <div className="flex gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
            <input
              type="number"
              min="1"
              value={donationAmount}
              onChange={(e) => setDonationAmount(e.target.value)}
              placeholder="Enter amount"
              className="input pl-8"
            />
          </div>
          <button
            disabled={!donationAmount || donating || !userCharity.charityId}
            className="btn-primary px-6"
          >
            Donate
          </button>
        </div>
        {!userCharity.charityId && (
          <p className="text-amber-600 text-xs mt-2">Select a charity first to make a donation.</p>
        )}
      </div>
    </div>
  );
}
