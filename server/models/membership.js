
import mongoose from "mongoose";

const membershipSchema = new mongoose.Schema(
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
      enum: ["pending", "joined", "rejected", "left"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

membershipSchema.index(
  { student: 1, club: 1 },
  { unique: true }
);

export default mongoose.model("Membership", membershipSchema);
