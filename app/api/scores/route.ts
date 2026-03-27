import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User, { IScore } from "@/models/User";
import Subscription from "@/models/Subscription";

// GET: fetch user's scores
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.user.id).select("scores subscriptionId");

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Sort scores by date, most recent first
    const scores = [...user.scores].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return NextResponse.json({ scores });
  } catch (error) {
    console.error("Get scores error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// POST: add a new score (rolling 5)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { value, date } = await req.json();

    if (!value || value < 1 || value > 45) {
      return NextResponse.json(
        { error: "Score must be between 1 and 45 (Stableford format)" },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json({ error: "Date is required" }, { status: 400 });
    }

    await connectDB();

    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check active subscription
    if (user.subscriptionId) {
      const sub = await Subscription.findById(user.subscriptionId);
      if (!sub || sub.status !== "active" || sub.endDate < new Date()) {
        return NextResponse.json(
          { error: "Active subscription required to enter scores" },
          { status: 403 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Active subscription required to enter scores" },
        { status: 403 }
      );
    }

    // Sort existing scores by date ascending (oldest first)
    const existingScores = [...user.scores].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    // Rolling 5: if already 5, remove oldest
    if (existingScores.length >= 5) {
      existingScores.shift(); // remove oldest
    }

    existingScores.push({ value: Number(value), date: new Date(date) });

    user.scores = existingScores;
    await user.save();

    // Return sorted descending (most recent first)
    const sortedScores = [...user.scores].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    return NextResponse.json({
      message: "Score added successfully",
      scores: sortedScores,
    });
  } catch (error) {
    console.error("Add score error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// DELETE: remove a specific score by its _id
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const scoreId = searchParams.get("scoreId");

    if (!scoreId) {
      return NextResponse.json({ error: "Score ID required" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(session.user.id);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    user.scores = user.scores.filter((s: IScore) => s._id?.toString() !== scoreId);
    await user.save();

    return NextResponse.json({ message: "Score removed", scores: user.scores });
  } catch (error) {
    console.error("Delete score error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
