import mongoose, { Document, Schema } from "mongoose";

export interface IScore {
  value: number;
  date: Date;
  _id?: mongoose.Types.ObjectId;
}

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  hashedPassword: string;
  role: "user" | "admin";
  subscriptionId?: mongoose.Types.ObjectId;
  charityId?: mongoose.Types.ObjectId;
  charityPercent: number;
  scores: IScore[];
  phone?: string;
  avatar?: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ScoreSchema = new Schema<IScore>(
  {
    value: {
      type: Number,
      required: true,
      min: 1,
      max: 45,
    },
    date: {
      type: Date,
      required: true,
    },
  },
  { _id: true }
);

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    hashedPassword: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
    subscriptionId: {
      type: Schema.Types.ObjectId,
      ref: "Subscription",
    },
    charityId: {
      type: Schema.Types.ObjectId,
      ref: "Charity",
    },
    charityPercent: {
      type: Number,
      default: 10,
      min: 10,
      max: 100,
    },
    scores: {
      type: [ScoreSchema],
      default: [],
      validate: {
        validator: (arr: IScore[]) => arr.length <= 5,
        message: "Maximum 5 scores allowed",
      },
    },
    phone: {
      type: String,
      trim: true,
    },
    avatar: {
      type: String,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });

export default mongoose.models.User ||
  mongoose.model<IUser>("User", UserSchema);
