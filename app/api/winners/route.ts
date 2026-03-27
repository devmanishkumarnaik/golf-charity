import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Winner from "@/models/Winner";
import Draw from "@/models/Draw";

// GET: list user's winners or all winners (admin)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const isAdmin = session.user.role === "admin";
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const status = searchParams.get("status");

    const query: Record<string, unknown> = isAdmin ? {} : { userId: session.user.id };
    if (status) query.verificationStatus = status;

    const [winners, total] = await Promise.all([
      Winner.find(query)
        .populate("userId", "name email")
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
    console.error("Get winners error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
