import mongoose, { Document, Schema } from "mongoose";

export interface IDrawResults {
  fiveMatch: string[];  // array of userId strings who matched 5
  fourMatch: string[];
  threeMatch: string[];
}

export interface IDraw extends Document {
  _id: mongoose.Types.ObjectId;
  month: number;
  year: number;
  numbers: number[];
  logicType: "random" | "algorithmic";
  status: "draft" | "simulated" | "published";
  prizePool: number;
  jackpotCarryover: number;
  results: IDrawResults;
  simulationData?: {
    numbers: number[];
    runAt: Date;
  };
  publishedAt?: Date;
  participantCount: number;
  totalPrizePaid: number;
  createdAt: Date;
  updatedAt: Date;
}

const DrawSchema = new Schema<IDraw>(
  {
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
    numbers: {
      type: [Number],
      default: [],
      validate: {
        validator: (arr: number[]) => arr.length === 0 || arr.length === 5,
        message: "Draw must have exactly 5 numbers or none",
      },
    },
    logicType: {
      type: String,
      enum: ["random", "algorithmic"],
      default: "random",
    },
    status: {
      type: String,
      enum: ["draft", "simulated", "published"],
      default: "draft",
    },
    prizePool: {
      type: Number,
      default: 0,
    },
    jackpotCarryover: {
      type: Number,
      default: 0,
    },
    results: {
      fiveMatch: { type: [String], default: [] },
      fourMatch: { type: [String], default: [] },
      threeMatch: { type: [String], default: [] },
    },
    simulationData: {
      numbers: [Number],
      runAt: Date,
    },
    publishedAt: {
      type: Date,
    },
    participantCount: {
      type: Number,
      default: 0,
    },
    totalPrizePaid: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

DrawSchema.index({ month: 1, year: 1 }, { unique: true });
DrawSchema.index({ status: 1 });

export default mongoose.models.Draw ||
  mongoose.model<IDraw>("Draw", DrawSchema);
