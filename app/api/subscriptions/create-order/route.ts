import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Subscription from "@/models/Subscription";
import User from "@/models/User";
import { createOrder, PLANS } from "@/lib/razorpay";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { plan } = await req.json();

    if (!plan || !["monthly", "yearly"].includes(plan)) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    await connectDB();

    // Check for existing active subscription
    const user = await User.findById(session.user.id);
    if (user?.subscriptionId) {
      const existingSub = await Subscription.findById(user.subscriptionId);
      if (existingSub?.status === "active" && existingSub.endDate > new Date()) {
        return NextResponse.json(
          { error: "You already have an active subscription" },
          { status: 409 }
        );
      }
    }

    // Create Razorpay order
    const order = await createOrder(plan as "monthly" | "yearly");

    // Create pending subscription record
    const subscription = await Subscription.create({
      userId: session.user.id,
      plan,
      status: "pending",
      amount: PLANS[plan as "monthly" | "yearly"].amount / 100, // store in rupees
      razorpayOrderId: order.id,
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      subscriptionId: subscription._id.toString(),
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json(
      { error: "Failed to create payment order" },
      { status: 500 }
    );
  }
}
