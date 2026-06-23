import express from "express";
import { submitCustomerOrder, getStoreOrders, updateOrderStatus } from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public: Customer submits order with payment proof
router.post("/site/:domainName/submit", upload.single("paymentProofImage"), submitCustomerOrder);

// Protected: Business owner views orders
router.get("/my-orders", protect, getStoreOrders);

// Protected: Business owner updates order status
router.put("/:orderId/status", protect, updateOrderStatus);

export default router;
