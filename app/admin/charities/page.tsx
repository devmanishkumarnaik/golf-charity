"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, Heart, Upload } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

interface Charity {
  _id: string;
  name: string;
  description: string;
  images: string[];
  website: string;
  featured: boolean;
  events: string[];
}

const CATEGORIES = ["Education", "Healthcare", "Environment", "Sports", "Community", "Arts", "General"];

const emptyForm = {
  name: "",
  description: "",
  website: "",
  featured: false,
  events: "",
  category: "General",
  imageFile: null as File | null,
  imagePreview: "",
};

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Charity | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [imageError, setImageError] = useState(false);

  const fetchCharities = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/charities");
      const data = await res.json();
      setCharities(data.charities || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCharities();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageError(false);
    setShowForm(true);
  };

  const openEdit = (c: Charity) => {
    setEditing(c);
    setImageError(false);
    setForm({
      name: c.name,
      description: c.description,
      website: c.website || "",
      featured: c.featured,
      events: Array.isArray(c.events)
        ? c.events.map((e: unknown) =>
            typeof e === "string" ? e : (e as { title?: string }).title || ""
          ).filter(Boolean).join("\n")
        : "",
      category: (c as { category?: string }).category || "General",
      imageFile: null,
      imagePreview: c.images?.[0] || "",
    });
    setShowForm(true);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      toast.error("Image must be under 5MB");
      e.target.value = "";
      return;
    }
    setImageError(false);
    setForm((f) => ({
      ...f,
      imageFile: file,
      imagePreview: URL.createObjectURL(file),
    }));
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this charity?")) return;
    const res = await fetch(`/api/charities/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Charity deleted");
      fetchCharities();
    } else {
      toast.error("Failed to delete");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Image is required when creating a new charity
    if (!editing && !form.imagePreview) {
      setImageError(true);
      toast.error("Please upload a charity image");
      return;
    }

    setSaving(true);
    try {
      let imageUrl = form.imagePreview;

      // Upload image if new file selected
      if (form.imageFile) {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve, reject) => {
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(form.imageFile!);
        });
        const uploadRes = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageData: base64, folder: "golf-charity/charities" }),
        });
        if (uploadRes.ok) {
          const uploaded = await uploadRes.json();
          imageUrl = uploaded.url;
        }
      }

      const payload = {
        name: form.name,
        description: form.description,
        website: form.website,
        featured: form.featured,
        category: form.category,
        events: form.events.split("\n").map((e) => e.trim()).filter(Boolean),
        images: imageUrl ? [imageUrl] : [],
      };

      const url = editing ? `/api/charities/${editing._id}` : "/api/charities";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        toast.success(editing ? "Charity updated" : "Charity created");
        setShowForm(false);
        fetchCharities();
      } else {
        const d = await res.json();
        toast.error(d.error || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>Charities</h1>
          <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>Manage charity partners and their profiles</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 bg-[#1C3D2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Charity
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-48 bg-white rounded-2xl animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : charities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center">
          <Heart className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400">No charities yet. Add your first charity.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {charities.map((c, i) => (
            <motion.div
              key={c._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group"
            >
              {c.images?.[0] ? (
                <div className="relative h-36">
                  <Image
                    src={c.images[0]}
                    alt={c.name}
                    fill
                    className="object-cover"
                  />
                  {c.featured && (
                    <span className="absolute top-2 left-2 bg-[#B8963E] text-white text-xs px-2 py-0.5 rounded-full font-medium">
                      Featured
                    </span>
                  )}
                </div>
              ) : (
                <div className="h-36 bg-gradient-to-br from-[#1C3D2E]/10 to-[#B8963E]/10 flex items-center justify-center">
                  <Heart className="w-10 h-10 text-[#1C3D2E]/30" />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{c.name}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{c.description}</p>
                  </div>
                  <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openEdit(c)}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Pencil className="w-3.5 h-3.5 text-gray-500" />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                </div>
                {c.website && (
                  <a
                    href={c.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-[#B8963E] hover:underline mt-1 block"
                  >
                    {c.website}
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && setShowForm(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl my-4"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing ? "Edit Charity" : "Add Charity"}
                </h2>
                <button onClick={() => setShowForm(false)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Charity Image {!editing && <span className="text-red-500">*</span>}
                    <span className="ml-2 text-xs font-normal text-gray-400">Max 5MB</span>
                  </label>
                  <div
                    className="border-2 border-dashed rounded-xl p-4 text-center transition-colors"
                    style={{
                      borderColor: imageError ? "#ef4444" : form.imagePreview ? "#1C3D2E" : undefined,
                      backgroundColor: imageError ? "rgba(239,68,68,0.04)" : undefined,
                    }}
                  >
                    {form.imagePreview ? (
                      <div className="relative">
                        <div className="relative h-32 rounded-lg overflow-hidden">
                          <Image src={form.imagePreview} alt="Preview" fill className="object-cover" />
                        </div>
                        <button
                          type="button"
                          onClick={() => { setForm((f) => ({ ...f, imageFile: null, imagePreview: "" })); setImageError(!editing); }}
                          className="absolute top-1 right-1 p-1 bg-white rounded-full shadow text-gray-500 hover:text-red-500"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer block">
                        <Upload className={`w-8 h-8 mx-auto mb-2 ${imageError ? "text-red-400" : "text-gray-300"}`} />
                        <span className={`text-sm ${imageError ? "text-red-500 font-medium" : "text-gray-400"}`}>
                          {imageError ? "Image is required — click to upload" : "Click to upload image"}
                        </span>
                        <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                      </label>
                    )}
                  </div>
                  {imageError && (
                    <p className="text-xs text-red-500 mt-1">A charity image is required.</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                  <textarea
                    required
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
                    style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                  <input
                    type="url"
                    value={form.website}
                    onChange={(e) => setForm((f) => ({ ...f, website: e.target.value }))}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Events (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={form.events}
                    onChange={(e) => setForm((f) => ({ ...f, events: e.target.value }))}
                    placeholder="Annual Golf Tournament&#10;Charity Gala 2025"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                  />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="w-4 h-4 rounded text-[#1C3D2E]"
                  />
                  <span className="text-sm text-gray-700">Feature on homepage</span>
                </label>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 px-4 py-2 bg-[#1C3D2E] text-white rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 disabled:opacity-50"
                  >
                    {saving ? "Saving..." : editing ? "Update" : "Create"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
