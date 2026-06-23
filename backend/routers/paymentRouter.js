import express from "express";
import {
  createPayment,
  getMyPayments,
  getAllPayments,
  approvePayment,
  rejectPayment,
} from "../controllers/paymentController.js";
import { 
  createRazorpayOrder, 
  verifyRazorpayPayment 
} from "../controllers/razorpayController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Razorpay Routes
router.post("/create-order", protect, createRazorpayOrder);
router.post("/verify-payment", protect, verifyRazorpayPayment);

// User submit payment proof
router.post(
  "/create",
  protect,
  upload.single("paymentProofImage"),
  createPayment
);

// User apne payments dekhe
router.get("/my-payments", protect, getMyPayments);

// Admin all payments dekhe
router.get("/admin/all", protect, adminOnly, getAllPayments);

// Admin approve kare
router.put("/admin/approve/:id", protect, adminOnly, approvePayment);

// Admin reject kare
router.put("/admin/reject/:id", protect, adminOnly, rejectPayment);

export default router;
