import mongoose from "mongoose";

const clubschema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    category: {
        type: String,
    },
    image: {
        type: String,
    },
    Fees: {
        type: Number,
    },
},{
        timestamps: true,
});

export default mongoose.model("club", clubschema);