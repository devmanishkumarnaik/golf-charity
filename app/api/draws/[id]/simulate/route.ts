import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Draw from "@/models/Draw";
import User from "@/models/User";
import Winner from "@/models/Winner";
import { randomDraw, algorithmicDraw, findDrawWinners } from "@/lib/draw-engine";
import { calculatePrizes } from "@/lib/prize-calculator";
import { sendWinnerNotification, sendDrawResultsEmail } from "@/lib/mailer";

// POST: simulate draw (admin only)
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    await connectDB();

    const { id } = await params;
    const draw = await Draw.findById(id);
    if (!draw) {
      return NextResponse.json({ error: "Draw not found" }, { status: 404 });
    }

    if (draw.status === "published") {
      return NextResponse.json({ error: "Draw already published" }, { status: 409 });
    }

    // Get all active subscribers with scores
    const activeUsers = await User.find({
      subscriptionId: { $exists: true, $ne: null },
    }).select("_id scores").lean();

    // Generate draw numbers
    let drawResult;
    if (draw.logicType === "algorithmic") {
      const allScores = activeUsers.map((u) => u.scores.map((s: { value: number }) => s.value));
      drawResult = algorithmicDraw(allScores);
    } else {
      drawResult = randomDraw();
    }

    // Find winners
    const participants = activeUsers
      .filter((u) => u.scores.length > 0)
      .map((u) => ({
        userId: u._id.toString(),
        scores: u.scores.map((s: { value: number }) => s.value),
      }));

    const winners = findDrawWinners(participants, drawResult.numbers);

    // Store simulation data
    draw.simulationData = {
      numbers: drawResult.numbers,
      runAt: new Date(),
    };
    draw.status = "simulated";
    await draw.save();

    const winnerCounts = {
      fiveMatch: winners.filter((w) => w.matchType === 5).length,
      fourMatch: winners.filter((w) => w.matchType === 4).length,
      threeMatch: winners.filter((w) => w.matchType === 3).length,
    };

    const prizes = calculatePrizes(draw.prizePool, draw.jackpotCarryover, winnerCounts);

    return NextResponse.json({
      message: "Simulation complete",
      numbers: drawResult.numbers,
      method: drawResult.method,
      winnerCounts,
      prizes,
      totalParticipants: participants.length,
    });
  } catch (error) {
    console.error("Simulate draw error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
