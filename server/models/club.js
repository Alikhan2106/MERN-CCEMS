
import mongoose from "mongoose";

const clubSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: String,
    category: String,
    image: String,

    Fees: {
      type: Number,
      default: 0,
    },

    coordinator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// A coordinator can be assigned to only one club.
clubSchema.index(
  { coordinator: 1 },
  {
    unique: true,
    partialFilterExpression: {
      coordinator: { $type: "objectId" },
    },
  }
);

export default mongoose.model("club", clubSchema);
