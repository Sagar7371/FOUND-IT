import { Router } from "express";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = Router();
router.get("/me", protect, authorize("admin"), (req, res) => {
  res.json({
    success: true,
    message: "Admin authorization verified.",
    admin: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role }
  });
});
export default router;
