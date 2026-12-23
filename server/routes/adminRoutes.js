import { Router } from "express";
import { authorize, protect } from "../middleware/authMiddleware.js";
import { deleteAdminItem, getAdminItems, getAdminOverview, getAdminSearch, getAdminUsers, updateAdminItemStatus, updateAdminUserStatus } from "../controllers/adminController.js";

const router = Router();
router.use(protect, authorize("admin"));
router.get("/me", (req, res) => res.json({ success:true, message:"Admin authorization verified.", admin:{ id:req.user._id, name:req.user.name, email:req.user.email, role:req.user.role } }));
router.get("/overview", getAdminOverview);
router.get("/search", getAdminSearch);
router.get("/users", getAdminUsers);
router.patch("/users/:id/status", updateAdminUserStatus);
router.get("/items", getAdminItems);
router.patch("/items/:id/status", updateAdminItemStatus);
router.delete("/items/:id", deleteAdminItem);
export default router;
