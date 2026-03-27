import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Winner from "@/models/Winner";

// GET: all winners with filters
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
    const verificationStatus = searchParams.get("verificationStatus");
    const paymentStatus = searchParams.get("paymentStatus");

    const query: Record<string, unknown> = {};
    if (verificationStatus) query.verificationStatus = verificationStatus;
    if (paymentStatus) query.paymentStatus = paymentStatus;

    const [winners, total] = await Promise.all([
      Winner.find(query)
        .populate("userId", "name email phone")
        .populate("drawId", "month year numbers")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Winner.countDocuments(query),
    ]);

    return NextResponse.json({
      winners,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Admin get winners error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: update winner verification or payment status
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { winnerId, verificationStatus, paymentStatus, adminNotes } = await req.json();

    if (!winnerId) {
      return NextResponse.json({ error: "Winner ID required" }, { status: 400 });
    }

    await connectDB();

    const updateData: Record<string, unknown> = {};
    if (verificationStatus) {
      updateData.verificationStatus = verificationStatus;
      if (verificationStatus === "approved") updateData.verifiedAt = new Date();
    }
    if (paymentStatus) {
      updateData.paymentStatus = paymentStatus;
      if (paymentStatus === "paid") updateData.paidAt = new Date();
    }
    if (adminNotes !== undefined) updateData.adminNotes = adminNotes;

    const winner = await Winner.findByIdAndUpdate(winnerId, updateData, {
      new: true,
    })
      .populate("userId", "name email")
      .populate("drawId", "month year numbers");

    if (!winner) {
      return NextResponse.json({ error: "Winner not found" }, { status: 404 });
    }

    return NextResponse.json({ winner });
  } catch (error) {
    console.error("Admin update winner error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
