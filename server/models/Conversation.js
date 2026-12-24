import mongoose from "mongoose";
const conversationSchema = new mongoose.Schema({
 item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
 participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
 lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: "Message", default: null },
 lastMessageAt: { type: Date, default: Date.now },
 closed: { type: Boolean, default: false }
}, { timestamps: true });
conversationSchema.index({ item: 1, participants: 1 }, { unique: true });
conversationSchema.index({ participants: 1, lastMessageAt: -1 });
export default mongoose.model("Conversation", conversationSchema);
