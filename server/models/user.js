
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    studentId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true,
    },

    role: {
      type: String,
      enum: ["student", "admin", "clubCoordinator"],
      default: "student",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
