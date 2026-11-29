
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    description: String,

    date: {
      type: Number,
      required: true,
    },

    category: String,
    image: String,

    venue: {
      type: String,
      required: true,
    },

    Fees: {
      type: Number,
      default: 0,
    },

    club: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "club",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("event", eventSchema);
