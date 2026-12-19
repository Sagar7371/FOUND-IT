import mongoose from "mongoose";
import Item from "../models/Item.js";

const allowedTypes = ["lost", "found"];
const allowedCategories = ["Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

export async function createItem(req, res, next) {
  try {
    const type = clean(req.body.type).toLowerCase();
    const title = clean(req.body.title);
    const description = clean(req.body.description);
    const category = clean(req.body.category);
    const location = clean(req.body.location);
    const eventDate = clean(req.body.eventDate);

    if (!allowedTypes.includes(type)) return res.status(400).json({ success: false, message: "Choose whether the item was lost or found." });
    if (title.length < 3 || title.length > 100) return res.status(400).json({ success: false, message: "Title must be between 3 and 100 characters." });
    if (description.length < 10 || description.length > 2000) return res.status(400).json({ success: false, message: "Description must be between 10 and 2000 characters." });
    if (!allowedCategories.includes(category) || !location || !eventDate || Number.isNaN(new Date(eventDate).getTime())) {
      return res.status(400).json({ success: false, message: "Category, location, and a valid date are required." });
    }
    if (new Date(eventDate) > new Date()) return res.status(400).json({ success: false, message: "Date cannot be in the future." });

    const item = await Item.create({
      type, title, description, category, location, eventDate,
      color: clean(req.body.color),
      identifyingDetails: clean(req.body.identifyingDetails),
      contactPhone: clean(req.body.contactPhone),
      imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
      owner: req.user._id
    });
    const populated = await item.populate("owner", "name");
    res.status(201).json({ success: true, message: "Your report has been published.", item: populated });
  } catch (error) { next(error); }
}

export async function listItems(req, res, next) {
  try {
    const { type, category, location, q, sort = "newest", page = "1", limit = "12" } = req.query;
    const filter = { status: "open" };
    if (allowedTypes.includes(type)) filter.type = type;
    if (category && category !== "All categories") filter.category = category;
    if (location) filter.location = { $regex: clean(location), $options: "i" };
    if (q) {
      const term = clean(q);
      filter.$or = ["title", "description", "category", "location", "color"].map((field) => ({ [field]: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" } }));
    }
    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(30, Math.max(1, Number.parseInt(limit, 10) || 12));
    const sortBy = sort === "oldest" ? { createdAt: 1 } : sort === "event-date" ? { eventDate: -1 } : { createdAt: -1 };
    const [items, total] = await Promise.all([
      Item.find(filter).select("-contactPhone").populate("owner", "name").sort(sortBy).skip((pageNumber - 1) * pageSize).limit(pageSize).lean(),
      Item.countDocuments(filter)
    ]);
    res.json({ success: true, items, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
}

export async function getItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: "Item not found." });
    const item = await Item.findById(req.params.id).select("-contactPhone").populate("owner", "name");
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    res.json({ success: true, item });
  } catch (error) { next(error); }
}

export async function listMyItems(req, res, next) {
  try {
    const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 }).lean();
    res.json({ success: true, items });
  } catch (error) { next(error); }
}

export async function updateItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: "Item not found." });
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "You can only edit your own reports." });
    const fields = ["title", "description", "category", "location", "color", "identifyingDetails", "contactPhone"];
    for (const field of fields) if (req.body[field] !== undefined) item[field] = clean(req.body[field]);
    if (req.body.status && ["open", "resolved"].includes(req.body.status)) item.status = req.body.status;
    if (req.file) item.imageUrl = `/uploads/${req.file.filename}`;
    await item.save();
    await item.populate("owner", "name");
    res.json({ success: true, message: "Report updated.", item });
  } catch (error) { next(error); }
}

export async function deleteItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: "Item not found." });
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: "Item not found." });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") return res.status(403).json({ success: false, message: "You can only delete your own reports." });
    await item.deleteOne();
    res.json({ success: true, message: "Report deleted." });
  } catch (error) { next(error); }
}
