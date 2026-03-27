import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import Subscription from "@/models/Subscription";
import Draw from "@/models/Draw";
import Winner from "@/models/Winner";
import Donation from "@/models/Donation";

const MONTH_NAMES = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    }

    await connectDB();

    const now = new Date();
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const [
      totalUsers,
      activeSubscriptions,
      totalDraws,
      publishedDraws,
      pendingWinners,
      totalWinnersPaid,
      donationAgg,
      recentUsers,
      revenueAgg,
      planAgg,
      monthlyRevenueAgg,
      prizePoolAgg,
      prizePaidAgg,
    ] = await Promise.all([
      User.countDocuments(),
      Subscription.countDocuments({ status: "active", endDate: { $gte: now } }),
      Draw.countDocuments(),
      Draw.countDocuments({ status: "published" }),
      Winner.countDocuments({ verificationStatus: "pending" }),
      Winner.countDocuments({ paymentStatus: "paid" }),
      Donation.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
      User.find().sort({ createdAt: -1 }).limit(5).select("name email createdAt").lean(),
      Subscription.aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]),
      Subscription.aggregate([
        { $match: { status: "active" } },
        { $group: { _id: "$plan", count: { $sum: 1 } } },
      ]),
      Subscription.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
            revenue: { $sum: "$amount" },
          },
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } },
      ]),
      // Total prize pool across all draws
      Draw.aggregate([{ $group: { _id: null, total: { $sum: "$prizePool" } } }]),
      // Total prize amount paid to winners
      Winner.aggregate([
        { $match: { paymentStatus: "paid" } },
        { $group: { _id: null, total: { $sum: "$prizeAmount" } } },
      ]),
    ]);

    const planCounts: Record<string, number> = {};
    for (const p of planAgg) planCounts[p._id] = p.count;

    const monthlyRevenue = monthlyRevenueAgg.map((r: { _id: { year: number; month: number }; revenue: number }) => ({
      month: `${MONTH_NAMES[r._id.month - 1]} ${String(r._id.year).slice(-2)}`,
      revenue: r.revenue,
    }));

    return NextResponse.json({
      totalUsers,
      activeSubscriptions,
      monthlySubscriptions: planCounts["monthly"] || 0,
      yearlySubscriptions: planCounts["yearly"] || 0,
      totalRevenue: revenueAgg[0]?.total || 0,
      totalCharityDonated: donationAgg[0]?.total || 0,
      totalDraws,
      publishedDraws,
      pendingWinners,
      totalWinnersPaid,
      totalPrizePool: prizePoolAgg[0]?.total || 0,
      totalPrizePaid: prizePaidAgg[0]?.total || 0,
      monthlyRevenue,
      recentUsers,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
