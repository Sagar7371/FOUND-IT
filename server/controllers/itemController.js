import mongoose from "mongoose";
import Item from "../models/Item.js";

const allowedTypes = ["lost", "found"];
const allowedCategories = ["Electronics", "Bags & Wallets", "Documents", "Keys", "Clothing", "Jewellery", "Accessories", "Pets", "Books & Stationery", "Other"];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}
function optionalCoordinate(value, min, max) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number >= min && number <= max ? number : NaN;
}
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function distanceKm(a, b) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;
  const dLat = radians(lat2 - lat1);
  const dLng = radians(lng2 - lng1);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function createItem(req, res, next) {
  try {
    const type = clean(req.body.type).toLowerCase();
    const title = clean(req.body.title);
    const description = clean(req.body.description);
    const category = clean(req.body.category);
    const location = clean(req.body.location);
    const eventDate = clean(req.body.eventDate);
    const latitude = optionalCoordinate(req.body.latitude, -90, 90);
    const longitude = optionalCoordinate(req.body.longitude, -180, 180);

    if (!allowedTypes.includes(type)) return res.status(400).json({ success: false, message: "Choose whether the item was lost or found." });
    if (title.length < 3 || title.length > 100) return res.status(400).json({ success: false, message: "Title must be between 3 and 100 characters." });
    if (description.length < 10 || description.length > 2000) return res.status(400).json({ success: false, message: "Description must be between 10 and 2000 characters." });
    if (!allowedCategories.includes(category) || !location || !eventDate || Number.isNaN(new Date(eventDate).getTime())) {
      return res.status(400).json({ success: false, message: "Category, location, and a valid date are required." });
    }
    if (Number.isNaN(latitude) || Number.isNaN(longitude) || ((latitude === null) !== (longitude === null))) {
      return res.status(400).json({ success: false, message: "Choose a valid location with both latitude and longitude." });
    }
    if (new Date(eventDate) > new Date()) return res.status(400).json({ success: false, message: "Date cannot be in the future." });

    const item = await Item.create({
      type, title, description, category, location, eventDate,
      address: clean(req.body.address),
      city: clean(req.body.city),
      state: clean(req.body.state),
      country: clean(req.body.country),
      landmark: clean(req.body.landmark),
      latitude, longitude,
      ...(latitude !== null ? { geoPoint: { type: "Point", coordinates: [longitude, latitude] } } : {}),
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


export async function getPublicOverview(req, res, next) {
  try {
    const [totalReports, lostItems, foundItems, successfullyReunited, categoryCounts, recentItems] = await Promise.all([
      Item.countDocuments(),
      Item.countDocuments({ type: "lost" }),
      Item.countDocuments({ type: "found" }),
      Item.countDocuments({ status: "resolved" }),
      Item.aggregate([
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      Item.find({ status: "open" })
        .select("-contactPhone -identifyingDetails")
        .populate("owner", "name")
        .sort({ createdAt: -1 })
        .limit(8)
        .lean()
    ]);
    res.json({
      success: true,
      stats: { totalReports, lostItems, foundItems, resolvedReports: successfullyReunited },
      categories: categoryCounts.filter(entry => entry._id).map(entry => ({ name: entry._id, count: entry.count })),
      recentItems
    });
  } catch (error) { next(error); }
}

export async function listCategories(req, res, next) {
  try {
    const categories = await Item.distinct("category");
    res.json({ success: true, categories: categories.filter(Boolean).sort((a, b) => a.localeCompare(b)) });
  } catch (error) { next(error); }
}

export async function listItems(req, res, next) {
  try {
    const { type, category, location, q, sort = "newest", page = "1", limit = "12", lat, lng, radius, dateFrom, dateTo } = req.query;
    const filter = { status: "open" };
    if (allowedTypes.includes(type)) filter.type = type;
    if (category && category !== "All categories") filter.category = category;
    if (location) filter.location = { $regex: escapeRegex(clean(location)), $options: "i" };
    if (q) {
      const term = escapeRegex(clean(q));
      filter.$or = ["title", "description", "category", "location", "color"].map((field) => ({ [field]: { $regex: term, $options: "i" } }));
    }
    if (dateFrom || dateTo) {
      filter.eventDate = {};
      if (dateFrom && !Number.isNaN(Date.parse(dateFrom))) filter.eventDate.$gte = new Date(dateFrom);
      if (dateTo && !Number.isNaN(Date.parse(dateTo))) {
        const end = new Date(dateTo);
        end.setUTCHours(23, 59, 59, 999);
        filter.eventDate.$lte = end;
      }
    }
    const hasCoordinates = lat !== undefined || lng !== undefined;
    let latitude = null;
    let longitude = null;
    let radiusKm = null;
    if (hasCoordinates) {
      latitude = optionalCoordinate(lat, -90, 90);
      longitude = optionalCoordinate(lng, -180, 180);
      radiusKm = radius === undefined || radius === "" || radius === "any" ? null : Number(radius);
      if (latitude === null || longitude === null || Number.isNaN(latitude) || Number.isNaN(longitude)) {
        return res.status(400).json({ success: false, message: "A valid latitude and longitude are required for radius search." });
      }
      if (radiusKm !== null && (!Number.isFinite(radiusKm) || ![1, 5, 10, 25, 50, 100].includes(radiusKm))) {
        return res.status(400).json({ success: false, message: "Choose a supported search radius." });
      }
    }
    const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
    const pageSize = Math.min(30, Math.max(1, Number.parseInt(limit, 10) || 12));
    let query = Item.find(filter);
    let countFilter = { ...filter };
    if (hasCoordinates) {
      query = Item.find({
        ...filter,
        geoPoint: {
          $near: {
            $geometry: { type: "Point", coordinates: [longitude, latitude] },
            ...(radiusKm !== null ? { $maxDistance: radiusKm * 1000 } : {})
          }
        }
      });
      countFilter = { ...filter, geoPoint: { $exists: true } };
      if (radiusKm !== null) {
        countFilter.geoPoint = { $geoWithin: { $centerSphere: [[longitude, latitude], radiusKm / 6378.1] } };
      }
    } else if (sort === "oldest") {
      query = query.sort({ createdAt: 1 });
    } else if (sort === "event-date") {
      query = query.sort({ eventDate: -1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }
    const [items, total] = await Promise.all([
      query.select("-contactPhone -identifyingDetails").populate("owner", "name").skip((pageNumber - 1) * pageSize).limit(pageSize).lean(),
      Item.countDocuments(countFilter)
    ]);
    const enriched = hasCoordinates ? items.map(item => ({
      ...item,
      distanceKm: item.geoPoint?.coordinates ? Number(distanceKm([longitude, latitude], item.geoPoint.coordinates).toFixed(2)) : null
    })) : items;
    res.json({ success: true, items: enriched, pagination: { page: pageNumber, limit: pageSize, total, pages: Math.ceil(total / pageSize) } });
  } catch (error) { next(error); }
}

export async function getItem(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ success: false, message: "Item not found." });
    const item = await Item.findById(req.params.id).select("-contactPhone -identifyingDetails").populate("owner", "name avatar createdAt");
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
    const fields = ["title", "description", "category", "location", "address", "city", "state", "country", "landmark", "color", "identifyingDetails", "contactPhone"];
    for (const field of fields) if (req.body[field] !== undefined) item[field] = clean(req.body[field]);
    if (req.body.latitude !== undefined || req.body.longitude !== undefined) {
      const latitude = optionalCoordinate(req.body.latitude, -90, 90);
      const longitude = optionalCoordinate(req.body.longitude, -180, 180);
      if (Number.isNaN(latitude) || Number.isNaN(longitude) || ((latitude === null) !== (longitude === null))) {
        return res.status(400).json({ success: false, message: "Choose a valid location with both latitude and longitude." });
      }
      item.latitude = latitude;
      item.longitude = longitude;
      item.geoPoint = latitude === null ? undefined : { type: "Point", coordinates: [longitude, latitude] };
    }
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
