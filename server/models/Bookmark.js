import mongoose from "mongoose";
const bookmarkSchema = new mongoose.Schema({ user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true } }, { timestamps: true });
bookmarkSchema.index({ user: 1, item: 1 }, { unique: true });
bookmarkSchema.index({ user: 1, createdAt: -1 });
export default mongoose.model("Bookmark", bookmarkSchema);
