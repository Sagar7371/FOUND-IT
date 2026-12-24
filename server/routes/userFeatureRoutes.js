import { Router } from "express";
import rateLimit from "express-rate-limit";
import { protect } from "../middleware/authMiddleware.js";
import {
 dashboardSummary,listSaved,saveItem,unsaveItem,savedIds,startConversation,listConversations,
 getConversation,sendMessage,parseNaturalSearch,assistantReply
} from "../controllers/userFeaturesController.js";
const router=Router();
const assistantLimiter=rateLimit({windowMs:60*1000,limit:12,standardHeaders:"draft-7",legacyHeaders:false,message:{success:false,message:"Assistant limit reached. Please wait a minute."}});
const messageLimiter=rateLimit({windowMs:60*1000,limit:30,standardHeaders:"draft-7",legacyHeaders:false,message:{success:false,message:"Message limit reached. Please slow down."}});
router.post("/search/interpret",assistantLimiter,parseNaturalSearch);
router.use(protect);
router.get("/dashboard",dashboardSummary);
router.get("/saved",listSaved);
router.get("/saved/ids",savedIds);
router.put("/saved/:itemId",saveItem);
router.delete("/saved/:itemId",unsaveItem);
router.post("/assistant",assistantLimiter,assistantReply);
router.post("/conversations/item/:itemId",messageLimiter,startConversation);
router.get("/conversations",listConversations);
router.get("/conversations/:id",getConversation);
router.post("/conversations/:id/messages",messageLimiter,sendMessage);
export default router;
