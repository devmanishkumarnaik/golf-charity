"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, ChevronUp, UserCheck, UserX, Mail, Edit, X, Plus, Trash2, Ban } from "lucide-react";
import toast from "react-hot-toast";

interface Score {
  _id?: string;
  value: number;
  date: string;
}

interface UserData {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  charityPercent?: number;
  scores?: Score[];
  subscription?: {
    plan: string;
    status: string;
    endDate: string;
    amount: number;
  };
}

type SortKey = "name" | "email" | "createdAt";

function SortIcon({ col, sortKey, sortDir }: { col: SortKey; sortKey: SortKey; sortDir: "asc" | "desc" }) {
  if (sortKey !== col) return null;
  return sortDir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
}

const statusColor = (status?: string) => {
  if (status === "active") return "bg-green-100 text-green-700";
  if (status === "cancelled") return "bg-red-100 text-red-700";
  return "bg-gray-100 text-gray-500";
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [filterRole, setFilterRole] = useState<"all" | "user" | "admin">("all");

  // Edit Scores Modal
  const [editScoresUser, setEditScoresUser] = useState<UserData | null>(null);
  const [editScores, setEditScores] = useState<Score[]>([]);
  const [newScore, setNewScore] = useState({ value: "", date: new Date().toISOString().split("T")[0] });
  const [savingScores, setSavingScores] = useState(false);

  // Action loading
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Delete confirmation
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<UserData | null>(null);
  const [deletingUser, setDeletingUser] = useState(false);

  const handleDeleteUser = async () => {
    if (!deleteConfirmUser) return;
    setDeletingUser(true);
    const res = await fetch(`/api/admin/users?userId=${deleteConfirmUser._id}`, { method: "DELETE" });
    setDeletingUser(false);
    if (res.ok) {
      toast.success(`${deleteConfirmUser.name} deleted successfully`);
      setDeleteConfirmUser(null);
      fetchUsers();
    } else {
      const data = await res.json();
      toast.error(data.error || "Failed to delete user");
    }
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRoleToggle = async (userId: string, currentRole: string) => {
    const newRole = currentRole === "admin" ? "user" : "admin";
    setActionLoading(userId + "-role");
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role: newRole }),
    });
    setActionLoading(null);
    if (res.ok) {
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } else {
      toast.error("Failed to update role");
    }
  };

  const handleCancelSubscription = async (userId: string, userName: string) => {
    if (!confirm(`Cancel subscription for ${userName}? This cannot be undone.`)) return;
    setActionLoading(userId + "-cancel");
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, cancelSubscription: true }),
    });
    setActionLoading(null);
    if (res.ok) {
      toast.success("Subscription cancelled");
      fetchUsers();
    } else {
      toast.error("Failed to cancel subscription");
    }
  };

  const openEditScores = (user: UserData) => {
    setEditScoresUser(user);
    setEditScores(
      (user.scores || []).map((s) => ({
        _id: s._id,
        value: s.value,
        date: typeof s.date === "string" ? s.date.split("T")[0] : s.date,
      }))
    );
    setNewScore({ value: "", date: new Date().toISOString().split("T")[0] });
  };

  const addScoreToEdit = () => {
    const val = Number(newScore.value);
    if (!val || val < 1 || val > 45) {
      toast.error("Score must be between 1 and 45");
      return;
    }
    if (editScores.length >= 5) {
      toast.error("Maximum 5 scores allowed. Remove one first.");
      return;
    }
    setEditScores([...editScores, { value: val, date: newScore.date }]);
    setNewScore({ value: "", date: new Date().toISOString().split("T")[0] });
  };

  const removeScoreFromEdit = (idx: number) => {
    setEditScores(editScores.filter((_, i) => i !== idx));
  };

  const saveEditScores = async () => {
    if (!editScoresUser) return;
    setSavingScores(true);
    const res = await fetch("/api/admin/users", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: editScoresUser._id, scores: editScores }),
    });
    setSavingScores(false);
    if (res.ok) {
      toast.success("Scores updated");
      setEditScoresUser(null);
      fetchUsers();
    } else {
      toast.error("Failed to update scores");
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const filtered = users
    .filter((u) => {
      const q = search.toLowerCase();
      return (
        (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
        (filterRole === "all" || u.role === filterRole)
      );
    })
    .sort((a, b) => {
      const va = a[sortKey] as string;
      const vb = b[sortKey] as string;
      return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl sm:text-2xl font-bold" style={{color:"#EEF3F0"}}>User Management</h1>
        <p className="text-sm mt-1" style={{color:"rgba(255,255,255,0.45)"}}>View, manage scores, and control subscriptions for all users</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as typeof filterRole)}
            className="px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#0F1A14", color: "#EEF3F0", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            <option value="all" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>All Roles</option>
            <option value="user" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Users</option>
            <option value="admin" style={{ backgroundColor: "#0F1A14", color: "#EEF3F0" }}>Admins</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {[
                  { label: "Name", key: "name" as SortKey },
                  { label: "Email", key: "email" as SortKey },
                ].map(({ label, key }) => (
                  <th
                    key={key}
                    onClick={() => handleSort(key)}
                    className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700"
                  >
                    <div className="flex items-center gap-1">
                      {label} <SortIcon col={key} sortKey={sortKey} sortDir={sortDir} />
                    </div>
                  </th>
                ))}
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Subscription</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Scores</th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Role</th>
                <th
                  onClick={() => handleSort("createdAt")}
                  className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide cursor-pointer hover:text-gray-700"
                >
                  <div className="flex items-center gap-1">Joined <SortIcon col="createdAt" sortKey={sortKey} sortDir={sortDir} /></div>
                </th>
                <th className="text-left px-6 py-3.5 text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-6 py-4">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-400">
                    No users found
                  </td>
                </tr>
              ) : (
                filtered.map((user, i) => (
                  <motion.tr
                    key={user._id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.02 }}
                    onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(28,61,46,0.06)"; }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                  >
                    <td className="px-6 py-4 font-medium text-gray-800">{user.name}</td>
                    <td className="px-6 py-4 text-gray-500">{user.email}</td>
                    <td className="px-6 py-4">
                      {user.subscription ? (
                        <div>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor(user.subscription.status)}`}>
                            {user.subscription.status} · {user.subscription.plan}
                          </span>
                          <p className="text-xs text-gray-400 mt-0.5">
                            Expires {new Date(user.subscription.endDate).toLocaleDateString("en-IN")}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-gray-400">No subscription</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-medium text-gray-700">
                          {(user.scores || []).length}/5
                        </span>
                        {(user.scores || []).length > 0 && (
                          <div className="flex gap-0.5 ml-1">
                            {(user.scores || []).slice(0, 3).map((s, idx) => (
                              <span key={idx} className="inline-flex items-center justify-center w-5 h-5 bg-[#1C3D2E]/10 text-[#1C3D2E] text-[10px] font-bold rounded-full">
                                {s.value}
                              </span>
                            ))}
                            {(user.scores || []).length > 3 && (
                              <span className="text-xs text-gray-400">+{(user.scores || []).length - 3}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        user.role === "admin" ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-600"
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-xs">
                      {new Date(user.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        {/* Edit Scores */}
                        <button
                          onClick={() => openEditScores(user)}
                          title="Edit Scores"
                          className="p-1.5 rounded-lg hover:bg-blue-50 transition-colors text-gray-500 hover:text-blue-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {/* Role Toggle */}
                        <button
                          onClick={() => handleRoleToggle(user._id, user.role)}
                          disabled={actionLoading === user._id + "-role"}
                          title={user.role === "admin" ? "Demote to User" : "Promote to Admin"}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        >
                          {user.role === "admin" ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                        </button>
                        {/* Cancel Subscription */}
                        {user.subscription?.status === "active" && (
                          <button
                            onClick={() => handleCancelSubscription(user._id, user.name)}
                            disabled={actionLoading === user._id + "-cancel"}
                            title="Cancel Subscription"
                            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-gray-500 hover:text-red-500 disabled:opacity-50"
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        )}
                        {/* Email */}
                        <a
                          href={`mailto:${user.email}`}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                        {/* Delete — only for non-admin users */}
                        {user.role !== "admin" && (
                          <button
                            onClick={() => setDeleteConfirmUser(user)}
                            title="Delete User"
                            className="p-1.5 rounded-lg hover:bg-red-50 transition-colors text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!loading && (
          <div className="px-6 py-3 border-t border-gray-100 text-xs text-gray-400">
            Showing {filtered.length} of {users.length} users
          </div>
        )}
      </div>

      {/* Edit Scores Modal */}
      <AnimatePresence>
        {editScoresUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setEditScoresUser(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Edit Scores</h2>
                  <p className="text-sm text-gray-500">{editScoresUser.name}</p>
                </div>
                <button onClick={() => setEditScoresUser(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Current scores */}
              <div className="space-y-2 mb-4">
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Current Scores ({editScores.length}/5)</p>
                {editScores.length === 0 ? (
                  <p className="text-sm text-gray-400 py-3 text-center">No scores yet</p>
                ) : (
                  editScores.map((s, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="w-10 h-10 rounded-full bg-[#1C3D2E] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {s.value}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-800">Score: {s.value}</p>
                        <p className="text-xs text-gray-400">{new Date(s.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                      </div>
                      <button
                        onClick={() => removeScoreFromEdit(idx)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Add new score */}
              {editScores.length < 5 && (
                <div className="border border-dashed border-gray-200 rounded-xl p-4 mb-5">
                  <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Add Score</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Score (1–45)</label>
                      <input
                        type="number"
                        min="1"
                        max="45"
                        value={newScore.value}
                        onChange={(e) => setNewScore({ ...newScore, value: e.target.value })}
                        placeholder="e.g. 32"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Date</label>
                      <input
                        type="date"
                        value={newScore.date}
                        max={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setNewScore({ ...newScore, date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1C3D2E]/20"
                      />
                    </div>
                  </div>
                  <button
                    onClick={addScoreToEdit}
                    className="mt-3 flex items-center gap-1.5 text-sm text-[#1C3D2E] hover:text-[#1C3D2E]/80 font-medium"
                  >
                    <Plus className="w-4 h-4" /> Add Score
                  </button>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setEditScoresUser(null)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={saveEditScores}
                  disabled={savingScores}
                  className="flex-1 px-4 py-2 bg-[#1C3D2E] text-white rounded-xl text-sm font-medium hover:bg-[#1C3D2E]/90 disabled:opacity-50"
                >
                  {savingScores ? "Saving..." : "Save Scores"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete User Confirm Modal */}
      <AnimatePresence>
        {deleteConfirmUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={(e) => e.target === e.currentTarget && setDeleteConfirmUser(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                  <Trash2 className="w-5 h-5 text-red-600" />
                </div>
                <button onClick={() => setDeleteConfirmUser(null)} className="p-1 hover:bg-gray-100 rounded-lg">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Delete User</h2>
              <p className="text-sm text-gray-500 mb-2">
                Are you sure you want to delete <span className="font-semibold text-gray-800">{deleteConfirmUser.name}</span>?
              </p>
              <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-5">
                This will permanently remove their account, subscription, scores, and all donation history. This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteConfirmUser(null)}
                  className="flex-1 px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteUser}
                  disabled={deletingUser}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-xl text-sm font-medium hover:bg-red-700 disabled:opacity-50"
                >
                  {deletingUser ? "Deleting..." : "Delete User"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
