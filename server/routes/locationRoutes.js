import { Router } from "express";
import { reverseLocation, searchLocations } from "../controllers/locationController.js";

const router = Router();
router.get("/search", searchLocations);
router.get("/reverse", reverseLocation);
export default router;
