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

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// POST: publish draw officially (admin only)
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

    // Use simulated numbers if available, else generate fresh
    let drawNumbers: number[];
    if (draw.simulationData?.numbers?.length === 5) {
      drawNumbers = draw.simulationData.numbers;
    } else {
      // Get all active subscribers
      const activeUsers = await User.find({
        subscriptionId: { $exists: true, $ne: null },
      }).select("_id scores").lean();

      let drawResult;
      if (draw.logicType === "algorithmic") {
        const allScores = activeUsers.map((u) => u.scores.map((s: { value: number }) => s.value));
        drawResult = algorithmicDraw(allScores);
      } else {
        drawResult = randomDraw();
      }
      drawNumbers = drawResult.numbers;
    }

    // Get all subscribers with scores
    const allUsers = await User.find({
      subscriptionId: { $exists: true, $ne: null },
    }).select("_id scores email name").lean();

    const participants = allUsers
      .filter((u) => u.scores.length > 0)
      .map((u) => ({
        userId: u._id.toString(),
        scores: u.scores.map((s: { value: number }) => s.value),
      }));

    const winnerData = findDrawWinners(participants, drawNumbers);

    const winnerCounts = {
      fiveMatch: winnerData.filter((w) => w.matchType === 5).length,
      fourMatch: winnerData.filter((w) => w.matchType === 4).length,
      threeMatch: winnerData.filter((w) => w.matchType === 3).length,
    };

    const prizes = calculatePrizes(draw.prizePool, draw.jackpotCarryover, winnerCounts);

    // Create Winner records
    const winnerDocs = winnerData.map((w) => {
      const matchType = w.matchType;
      const prizeAmount =
        matchType === 5
          ? prizes.perWinner.fiveMatch
          : matchType === 4
          ? prizes.perWinner.fourMatch
          : prizes.perWinner.threeMatch;

      return {
        userId: w.userId,
        drawId: draw._id,
        matchType,
        prizeAmount,
        userScores: w.userScores,
        drawNumbers,
        matchedNumbers: w.matchedNumbers,
        verificationStatus: "pending",
        paymentStatus: "pending",
      };
    });

    if (winnerDocs.length > 0) {
      await Winner.insertMany(winnerDocs);
    }

    // Publish draw
    draw.numbers = drawNumbers;
    draw.status = "published";
    draw.publishedAt = new Date();
    draw.results = {
      fiveMatch: winnerData.filter((w) => w.matchType === 5).map((w) => w.userId),
      fourMatch: winnerData.filter((w) => w.matchType === 4).map((w) => w.userId),
      threeMatch: winnerData.filter((w) => w.matchType === 3).map((w) => w.userId),
    };
    draw.totalPrizePaid =
      winnerCounts.fiveMatch * prizes.perWinner.fiveMatch +
      winnerCounts.fourMatch * prizes.perWinner.fourMatch +
      winnerCounts.threeMatch * prizes.perWinner.threeMatch;

    // Rollover jackpot if no 5-match winner
    if (winnerCounts.fiveMatch === 0) {
      draw.jackpotCarryover = prizes.jackpotPool;
    }

    await draw.save();

    // Send notifications asynchronously
    const monthName = MONTHS[draw.month - 1];
    allUsers.forEach((user) => {
      sendDrawResultsEmail(
        user.name,
        user.email,
        drawNumbers,
        monthName,
        draw.year
      ).catch(console.error);
    });

    winnerData.forEach(async (w) => {
      const user = allUsers.find((u) => u._id.toString() === w.userId);
      if (user) {
        const prizeAmount =
          w.matchType === 5
            ? prizes.perWinner.fiveMatch
            : w.matchType === 4
            ? prizes.perWinner.fourMatch
            : prizes.perWinner.threeMatch;
        sendWinnerNotification(user.name, user.email, w.matchType, prizeAmount).catch(
          console.error
        );
      }
    });

    return NextResponse.json({
      message: "Draw published successfully",
      numbers: drawNumbers,
      winnerCounts,
      prizes,
    });
  } catch (error) {
    console.error("Publish draw error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
