import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export const PLANS = {
  monthly: {
    amount: 49900, // in paise (₹499)
    currency: "INR",
    period: "monthly" as const,
    interval: 1,
    name: "Monthly Plan",
    description: "Monthly Golf Charity subscription",
  },
  yearly: {
    amount: 499900, // in paise (₹4999)
    currency: "INR",
    period: "yearly" as const,
    interval: 1,
    name: "Yearly Plan",
    description: "Yearly Golf Charity subscription (save 17%)",
  },
};

export async function createOrder(
  plan: "monthly" | "yearly"
): Promise<{ id: string; amount: number; currency: string }> {
  const planConfig = PLANS[plan];

  const order = await razorpay.orders.create({
    amount: planConfig.amount,
    currency: planConfig.currency,
    receipt: `receipt_${Date.now()}`,
    notes: {
      plan,
    },
  });

  return {
    id: order.id,
    amount: planConfig.amount,
    currency: planConfig.currency,
  };
}

export function verifyPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const body = orderId + "|" + paymentId;
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(body.toString())
    .digest("hex");

  return expectedSignature === signature;
}

export function verifyWebhookSignature(
  body: string,
  signature: string
): boolean {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
    .update(body)
    .digest("hex");

  return expectedSignature === signature;
}

export default razorpay;
