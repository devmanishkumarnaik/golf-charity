import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import Subscription from "@/models/Subscription";
import User from "@/models/User";
import Donation from "@/models/Donation";
import Charity from "@/models/Charity";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { sendSubscriptionConfirmation } from "@/lib/mailer";
import { calculateCharityContribution } from "@/lib/prize-calculator";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      subscriptionId,
    } = await req.json();

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature ||
      !subscriptionId
    ) {
      return NextResponse.json(
        { error: "Missing payment details" },
        { status: 400 }
      );
    }

    // Verify Razorpay signature
    const isValid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid payment signature" },
        { status: 400 }
      );
    }

    await connectDB();

    // Fetch and update subscription
    const subscription = await Subscription.findById(subscriptionId);
    if (!subscription || subscription.userId.toString() !== session.user.id) {
      return NextResponse.json(
        { error: "Subscription not found" },
        { status: 404 }
      );
    }

    const startDate = new Date();
    const endDate = new Date();
    if (subscription.plan === "monthly") {
      endDate.setMonth(endDate.getMonth() + 1);
    } else {
      endDate.setFullYear(endDate.getFullYear() + 1);
    }

    subscription.status = "active";
    subscription.startDate = startDate;
    subscription.endDate = endDate;
    subscription.renewalDate = endDate;
    subscription.razorpayPaymentId = razorpay_payment_id;
    await subscription.save();

    // Update user's subscriptionId
    const user = await User.findById(session.user.id);
    if (user) {
      user.subscriptionId = subscription._id;
      await user.save();

      // Create charity donation record
      if (user.charityId) {
        const charityAmount = calculateCharityContribution(
          subscription.amount,
          user.charityPercent
        );
        const now = new Date();
        await Donation.create({
          userId: user._id,
          charityId: user.charityId,
          amount: charityAmount,
          subscriptionId: subscription._id,
          month: now.getMonth() + 1,
          year: now.getFullYear(),
          type: "subscription",
          percentage: user.charityPercent,
        });

        // Update charity totals
        await Charity.findByIdAndUpdate(user.charityId, {
          $inc: {
            totalDonationsReceived: charityAmount,
            supportersCount: 1,
          },
        });
      }

      // Send confirmation email
      sendSubscriptionConfirmation(
        user.name,
        user.email,
        subscription.plan,
        endDate
      ).catch(console.error);
    }

    return NextResponse.json({
      message: "Subscription activated successfully",
      subscription: {
        id: subscription._id.toString(),
        plan: subscription.plan,
        status: subscription.status,
        endDate: subscription.endDate,
      },
    });
  } catch (error) {
    console.error("Verify payment error:", error);
    return NextResponse.json(
      { error: "Payment verification failed" },
      { status: 500 }
    );
  }
}
