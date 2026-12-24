import mongoose from "mongoose";

const pointSchema = new mongoose.Schema({
  type: { type: String, enum: ["Point"], required: true },
  coordinates: { type: [Number], required: true }
}, { _id: false });

const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ["lost", "found"], required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  category: { type: String, required: true, trim: true, maxlength: 60, index: true },
  location: { type: String, required: true, trim: true, maxlength: 160, index: true },
  address: { type: String, trim: true, maxlength: 300, default: "" },
  city: { type: String, trim: true, maxlength: 100, default: "" },
  state: { type: String, trim: true, maxlength: 100, default: "" },
  country: { type: String, trim: true, maxlength: 100, default: "" },
  landmark: { type: String, trim: true, maxlength: 160, default: "" },
  latitude: { type: Number, min: -90, max: 90, default: null },
  longitude: { type: Number, min: -180, max: 180, default: null },
  geoPoint: { type: pointSchema, default: undefined },
  eventDate: { type: Date, required: true },
  imageUrl: { type: String, default: "" },
  color: { type: String, trim: true, maxlength: 50, default: "" },
  identifyingDetails: { type: String, trim: true, maxlength: 500, default: "" },
  contactPhone: { type: String, trim: true, maxlength: 25, default: "" },
  status: { type: String, enum: ["open", "resolved"], default: "open", index: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true }
}, { timestamps: true });

itemSchema.index({ title: "text", description: "text", category: "text", location: "text" });
itemSchema.index({ geoPoint: "2dsphere" });
export default mongoose.model("Item", itemSchema);
