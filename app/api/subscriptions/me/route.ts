import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.user.id)
      .populate("subscriptionId", "plan status endDate renewalDate amount startDate cancelledAt")
      .populate("charityId", "name category")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const sub = user.subscriptionId as {
      plan: string;
      status: string;
      endDate: Date;
      renewalDate?: Date;
      amount: number;
      startDate: Date;
      cancelledAt?: Date;
    } | null;

    const charity = user.charityId as {
      _id: string;
      name: string;
      category: string;
    } | null;

    return NextResponse.json({
      subscription: sub
        ? {
            plan: sub.plan,
            status: sub.status,
            endDate: sub.endDate,
            renewalDate: sub.renewalDate || sub.endDate,
            amount: sub.amount,
            startDate: sub.startDate,
            cancelledAt: sub.cancelledAt,
          }
        : null,
      charity: charity
        ? { _id: String((user.charityId as { _id: unknown })._id), name: charity.name, category: charity.category }
        : null,
      charityPercent: user.charityPercent ?? 10,
    });
  } catch (error) {
    console.error("Subscription me error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
