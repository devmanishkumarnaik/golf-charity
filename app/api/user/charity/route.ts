import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

// GET: get user's charity settings
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    await connectDB();
    const user = await User.findById(session.user.id)
      .select("charityId charityPercent")
      .populate("charityId", "name category");
    return NextResponse.json({ charity: user?.charityId, charityPercent: user?.charityPercent });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// PUT: update user's charity selection and percentage
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { charityId, charityPercent } = await req.json();

    if (charityPercent < 10 || charityPercent > 100) {
      return NextResponse.json(
        { error: "Charity percent must be between 10 and 100" },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findByIdAndUpdate(
      session.user.id,
      { charityId: charityId || undefined, charityPercent },
      { new: true }
    ).select("charityId charityPercent");

    return NextResponse.json({ message: "Updated", user });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
