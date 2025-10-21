import mongoose from "mongoose";

const tranSchema = new mongoose.Schema({
    type: { type: String, required: true, enum: ["income", "expense"] },
    amount: { type: Number, required: true },
    category: { type: String, required: true },
    date: { type: Date, default: Date.now },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" }

})
export default mongoose.model("Tran", tranSchema);
