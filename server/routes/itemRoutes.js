import { Router } from "express";
import { createItem, deleteItem, getItem, listCategories, listItems, listMyItems, updateItem } from "../controllers/itemController.js";
import { protect } from "../middleware/authMiddleware.js";
import { uploadItemImage } from "../middleware/uploadMiddleware.js";

const router = Router();
router.get("/categories", listCategories);\nrouter.get("/", listItems);
router.get("/mine", protect, listMyItems);
router.post("/", protect, uploadItemImage, createItem);
router.get("/:id", getItem);
router.patch("/:id", protect, uploadItemImage, updateItem);
router.delete("/:id", protect, deleteItem);
export default router;
