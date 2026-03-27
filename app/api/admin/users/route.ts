import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Subscription from "@/models/Subscription";
import Donation from "@/models/Donation";

// GET: list all users
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const search = searchParams.get("search") || "";

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select("-hashedPassword")
        .populate("subscriptionId", "plan status endDate amount")
        .populate("charityId", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    // Normalize subscriptionId → subscription for the frontend
    const normalized = users.map((u) => ({
      ...u,
      subscription: u.subscriptionId || null,
      subscriptionId: undefined,
    }));

    return NextResponse.json({
      users: normalized,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Admin get users error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: permanently delete a user and all associated data
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    if (user.role === "admin") {
      return NextResponse.json({ error: "Cannot delete admin accounts" }, { status: 403 });
    }

    // Cascade delete: subscription → donations → user
    if (user.subscriptionId) {
      await Subscription.findByIdAndDelete(user.subscriptionId);
    }
    await Donation.deleteMany({ userId: user._id });
    await User.findByIdAndDelete(userId);

    return NextResponse.json({ success: true, message: "User and all associated data deleted" });
  } catch (error) {
    console.error("Admin delete user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: update user (role, scores, cancel subscription)
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { userId, role, charityPercent, scores, cancelSubscription } = body;

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    await connectDB();

    // Handle subscription cancellation
    if (cancelSubscription) {
      const user = await User.findById(userId).select("subscriptionId");
      if (user?.subscriptionId) {
        await Subscription.findByIdAndUpdate(user.subscriptionId, {
          status: "cancelled",
          cancelledAt: new Date(),
        });
      }
      return NextResponse.json({ success: true, message: "Subscription cancelled" });
    }

    const updateData: Record<string, unknown> = {};
    if (role) updateData.role = role;
    if (charityPercent !== undefined) updateData.charityPercent = charityPercent;
    // scores: admin can replace user's score array (each score needs value 1-45 and date)
    if (Array.isArray(scores)) {
      const cleaned = scores
        .filter((s: { value: number; date: string }) => s.value >= 1 && s.value <= 45)
        .slice(0, 5)
        .map((s: { value: number; date: string; _id?: string }) => ({
          value: s.value,
          date: new Date(s.date),
        }));
      updateData.scores = cleaned;
    }

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true })
      .select("-hashedPassword");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Admin update user error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
