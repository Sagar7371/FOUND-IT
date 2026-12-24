import mongoose from "mongoose";
const conversationSchema = new mongoose.Schema({
 item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
 conversationKey: { type: String, required: true, unique: true },
 participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
 lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
 lastMessageAt: { type: Date, default: Date.now },
 closed: { type: Boolean, default: false }
}, { timestamps: true });
conversationSchema.index({ item: 1, lastMessageAt: -1 });
conversationSchema.index({ participants: 1, lastMessageAt: -1 });
export default mongoose.model("Conversation", conversationSchema);
