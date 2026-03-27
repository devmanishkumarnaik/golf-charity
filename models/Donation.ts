import mongoose, { Document, Schema } from "mongoose";

export interface IDonation extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  charityId: mongoose.Types.ObjectId;
  amount: number;
  subscriptionId?: mongoose.Types.ObjectId;
  month: number;
  year: number;
  type: "subscription" | "independent";
  percentage?: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

const DonationSchema = new Schema<IDonation>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    charityId: {
      type: Schema.Types.ObjectId,
      ref: "Charity",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
    },
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ["subscription", "independent"],
      default: "subscription",
    },
    percentage: {
      type: Number,
      min: 10,
      max: 100,
    },
    currency: {
      type: String,
      default: "INR",
    },
  },
  {
    timestamps: true,
  }
);

DonationSchema.index({ userId: 1 });
DonationSchema.index({ charityId: 1 });
DonationSchema.index({ month: 1, year: 1 });

export default mongoose.models.Donation ||
  mongoose.model<IDonation>("Donation", DonationSchema);
