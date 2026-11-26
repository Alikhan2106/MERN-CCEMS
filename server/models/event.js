import mongoose from "mongoose";

const eventschema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    date: {
        type: Number,
        required: true,
    },
    category: {
        type: String,
    },
    image: {
        type: String,
    },
    venue: {
        type: String,
        required: true,
    },
    Fees: {
        type: Number,
    },
},{
        timestamps: true,
});

export default mongoose.model("event", eventschema);