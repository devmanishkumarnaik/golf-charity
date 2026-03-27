import mongoose, { Document, Schema } from "mongoose";

export interface ICharityEvent {
  title: string;
  date: Date;
  description?: string;
  location?: string;
}

export interface ICharity extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  images: string[];
  logo?: string;
  events: ICharityEvent[];
  featured: boolean;
  website?: string;
  registrationNumber?: string;
  totalDonationsReceived: number;
  supportersCount: number;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

const CharityEventSchema = new Schema<ICharityEvent>(
  {
    title: { type: String, required: true },
    date: { type: Date, required: true },
    description: { type: String },
    location: { type: String },
  },
  { _id: true }
);

const CharitySchema = new Schema<ICharity>(
  {
    name: {
      type: String,
      required: [true, "Charity name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    images: {
      type: [String],
      default: [],
    },
    logo: {
      type: String,
    },
    events: {
      type: [CharityEventSchema],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    website: {
      type: String,
    },
    registrationNumber: {
      type: String,
    },
    totalDonationsReceived: {
      type: Number,
      default: 0,
    },
    supportersCount: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      default: "General",
    },
  },
  {
    timestamps: true,
  }
);

CharitySchema.index({ name: "text", description: "text" });
CharitySchema.index({ featured: -1 });

export default mongoose.models.Charity ||
  mongoose.model<ICharity>("Charity", CharitySchema);
