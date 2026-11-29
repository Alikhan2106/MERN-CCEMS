
import mongoose from "mongoose";

const coordinatorApplicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "club",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

coordinatorApplicationSchema.index(
  { student: 1, club: 1 },
  { unique: true }
);

export default mongoose.model(
  "CoordinatorApplication",
  coordinatorApplicationSchema
);
