import mongoose, { Document, Schema } from "mongoose";

export interface IWinner extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  drawId: mongoose.Types.ObjectId;
  matchType: 3 | 4 | 5;
  prizeAmount: number;
  proofUrl?: string;
  proofPublicId?: string;
  verificationStatus: "pending" | "approved" | "rejected";
  paymentStatus: "pending" | "paid";
  adminNotes?: string;
  verifiedAt?: Date;
  paidAt?: Date;
  userScores: number[];
  drawNumbers: number[];
  matchedNumbers: number[];
  createdAt: Date;
  updatedAt: Date;
}

const WinnerSchema = new Schema<IWinner>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    drawId: {
      type: Schema.Types.ObjectId,
      ref: "Draw",
      required: true,
    },
    matchType: {
      type: Number,
      enum: [3, 4, 5],
      required: true,
    },
    prizeAmount: {
      type: Number,
      required: true,
      default: 0,
    },
    proofUrl: {
      type: String,
    },
    proofPublicId: {
      type: String,
    },
    verificationStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    adminNotes: {
      type: String,
    },
    verifiedAt: {
      type: Date,
    },
    paidAt: {
      type: Date,
    },
    userScores: {
      type: [Number],
      default: [],
    },
    drawNumbers: {
      type: [Number],
      default: [],
    },
    matchedNumbers: {
      type: [Number],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

WinnerSchema.index({ userId: 1 });
WinnerSchema.index({ drawId: 1 });
WinnerSchema.index({ verificationStatus: 1 });
WinnerSchema.index({ paymentStatus: 1 });

export default mongoose.models.Winner ||
  mongoose.model<IWinner>("Winner", WinnerSchema);
