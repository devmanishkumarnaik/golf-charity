import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Draw from "@/models/Draw";
import Subscription from "@/models/Subscription";
import Winner from "@/models/Winner";
import { calculatePrizePool } from "@/lib/prize-calculator";

// GET: list draws (published for users, all for admins)
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await getServerSession(authOptions);
    const isAdmin = session?.user?.role === "admin";

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const query = isAdmin ? {} : { status: "published" };

    const [draws, total] = await Promise.all([
      Draw.find(query)
        .sort({ year: -1, month: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Draw.countDocuments(query),
    ]);

    // Current jackpot carryover from last draw
    const lastDraw = await Draw.findOne({ status: "published" }).sort({ year: -1, month: -1 });
    const jackpotCarryover = lastDraw?.results?.fiveMatch?.length === 0
      ? lastDraw.jackpotCarryover + Math.floor(lastDraw.prizePool * 0.4)
      : 0;

    return NextResponse.json({
      draws,
      jackpotCarryover,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Get draws error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: create a new draw (admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { month, year, logicType } = await req.json();

    if (!month || !year) {
      return NextResponse.json(
        { error: "Month and year are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check for duplicate
    const existing = await Draw.findOne({ month, year });
    if (existing) {
      return NextResponse.json(
        { error: "A draw for this month/year already exists" },
        { status: 409 }
      );
    }

    // Calculate prize pool based on active subscribers
    const activeSubCount = await Subscription.countDocuments({
      status: "active",
      endDate: { $gte: new Date() },
    });
    const prizePool = calculatePrizePool(activeSubCount);

    // Get jackpot carryover from previous draw
    const lastDraw = await Draw.findOne({ status: "published" }).sort({ year: -1, month: -1 });
    const jackpotCarryover =
      lastDraw && lastDraw.results?.fiveMatch?.length === 0
        ? lastDraw.jackpotCarryover + Math.floor(lastDraw.prizePool * 0.4)
        : 0;

    const draw = await Draw.create({
      month,
      year,
      logicType: logicType || "random",
      status: "draft",
      prizePool,
      jackpotCarryover,
      participantCount: activeSubCount,
    });

    return NextResponse.json({ draw }, { status: 201 });
  } catch (error) {
    console.error("Create draw error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: delete a draw (admin only, draft/simulated only)
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const drawId = searchParams.get("drawId");

    if (!drawId) {
      return NextResponse.json({ error: "Draw ID required" }, { status: 400 });
    }

    await connectDB();

    const draw = await Draw.findById(drawId);
    if (!draw) {
      return NextResponse.json({ error: "Draw not found" }, { status: 404 });
    }
    if (draw.status === "published") {
      return NextResponse.json(
        { error: "Published draws cannot be deleted. They have winner records." },
        { status: 400 }
      );
    }

    // Delete any winner records linked to this draw (from simulations)
    await Winner.deleteMany({ drawId: draw._id });
    await Draw.findByIdAndDelete(drawId);

    return NextResponse.json({ success: true, message: "Draw deleted successfully" });
  } catch (error) {
    console.error("Delete draw error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
