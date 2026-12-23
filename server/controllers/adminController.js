import mongoose from "mongoose";
import User from "../models/User.js";
import Item from "../models/Item.js";

export async function getAdminSearch(req, res, next) {
  try {
    const q = String(req.query.q || "").trim().slice(0, 100);
    if (!q) return res.json({ success: true, users: [], items: [] });
    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const [users, items] = await Promise.all([
      User.find({
        $or: [{ name: { $regex: safe, $options: "i" } }, { email: { $regex: safe, $options: "i" } }]
      }).select("name email role status").sort({ createdAt: -1 }).limit(6).lean(),
      Item.find({
        $or: ["title", "category", "location", "description"].map(field => ({ [field]: { $regex: safe, $options: "i" } }))
      }).select("title type category location status imageUrl createdAt").populate("owner", "name").sort({ createdAt: -1 }).limit(8).lean()
    ]);
    res.json({ success: true, users, items });
  } catch (error) { next(error); }
}

export async function getAdminOverview(req, res, next) {
  try {
    const [totalUsers, activeUsers, suspendedUsers, totalItems, lostItems, foundItems, openItems, resolvedItems, recentUsers, recentItems] = await Promise.all([
      User.countDocuments(), User.countDocuments({ status: "active" }), User.countDocuments({ status: "suspended" }),
      Item.countDocuments(), Item.countDocuments({ type: "lost" }), Item.countDocuments({ type: "found" }),
      Item.countDocuments({ status: "open" }), Item.countDocuments({ status: "resolved" }),
      User.find().select("name email role status createdAt").sort({ createdAt: -1 }).limit(5).lean(),
      Item.find().populate("owner", "name email").sort({ createdAt: -1 }).limit(6).lean()
    ]);
    const since = new Date(); since.setDate(since.getDate() - 6); since.setHours(0,0,0,0);
    const daily = await Item.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const categories = await Item.aggregate([
      { $group: { _id: "$category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]);
    const monthly = await Item.aggregate([
      { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5)) } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const activity = [
      ...recentUsers.map(user => ({ id: `user-${user._id}`, kind: "registration", title: `${user.name} joined FindIt`, timestamp: user.createdAt })),
      ...recentItems.map(item => ({
        id: `item-${item._id}`,
        kind: item.status === "resolved" ? "resolved" : item.type,
        title: item.status === "resolved" ? `${item.title} was marked resolved` : `${item.title} was reported ${item.type}`,
        timestamp: item.status === "resolved" ? (item.updatedAt || item.createdAt) : item.createdAt
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 8);
    res.json({ success: true, stats: { totalUsers, activeUsers, suspendedUsers, totalItems, lostItems, foundItems, openItems, resolvedItems }, daily, monthly, categories, activity, recentUsers, recentItems });
  } catch (error) { next(error); }
}

export async function getAdminUsers(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const q = String(req.query.q || "").trim().slice(0, 100);
    const filter = {};
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ name: { $regex: safe, $options: "i" } }, { email: { $regex: safe, $options: "i" } }];
    }
    if (["user", "moderator", "admin"].includes(req.query.role)) filter.role = req.query.role;
    if (["active", "suspended"].includes(req.query.status)) filter.status = req.query.status;
    const [users, total] = await Promise.all([
      User.find(filter).select("name email role status createdAt avatar").sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      User.countDocuments(filter)
    ]);
    res.json({ success: true, users, pagination: { page, limit, total, pages: Math.ceil(total/limit) } });
  } catch (error) { next(error); }
}

export async function updateAdminUserStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success:false, message:"User not found." });
    if (String(req.user._id) === req.params.id) return res.status(400).json({ success:false, message:"You cannot change your own account status." });
    const { status } = req.body;
    if (!["active", "suspended"].includes(status)) return res.status(400).json({ success:false, message:"Choose a valid account status." });
    const user = await User.findByIdAndUpdate(req.params.id, { status }, { new:true, runValidators:true }).select("name email role status createdAt");
    if (!user) return res.status(404).json({ success:false, message:"User not found." });
    res.json({ success:true, message: status === "active" ? "Account reactivated." : "Account suspended.", user });
  } catch (error) { next(error); }
}

export async function getAdminItems(req, res, next) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const q = String(req.query.q || "").trim().slice(0, 100);
    const filter = {};
    if (["lost", "found"].includes(req.query.type)) filter.type = req.query.type;
    if (["open", "resolved"].includes(req.query.status)) filter.status = req.query.status;
    if (q) {
      const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["title", "description", "category", "location"].map(field => ({ [field]: { $regex: safe, $options: "i" } }));
    }
    const [items, total] = await Promise.all([
      Item.find(filter).populate("owner", "name email").sort({ createdAt: -1 }).skip((page-1)*limit).limit(limit).lean(),
      Item.countDocuments(filter)
    ]);
    res.json({ success:true, items, pagination:{ page, limit, total, pages:Math.ceil(total/limit) } });
  } catch (error) { next(error); }
}

export async function updateAdminItemStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success:false, message:"Report not found." });
    if (!["open", "resolved"].includes(req.body.status)) return res.status(400).json({ success:false, message:"Choose a valid report status." });
    const item = await Item.findByIdAndUpdate(req.params.id, { status:req.body.status }, { new:true, runValidators:true }).populate("owner", "name email");
    if (!item) return res.status(404).json({ success:false, message:"Report not found." });
    res.json({ success:true, message:"Report status updated.", item });
  } catch (error) { next(error); }
}

export async function deleteAdminItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success:false, message:"Report not found." });
    const item = await Item.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success:false, message:"Report not found." });
    res.json({ success:true, message:"Report removed from FindIt." });
  } catch (error) { next(error); }
}
