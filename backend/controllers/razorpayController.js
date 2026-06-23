import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/Payment.js";
import Business from "../models/Business.js";

// Create Order
export const createRazorpayOrder = async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      console.error("Razorpay Keys are missing from .env");
      return res.status(500).json({ success: false, message: "Server configuration error: Missing payment keys" });
    }

    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const { amount, planName, domainId, domainName } = req.body;

    const options = {
      amount: Math.round(Number(amount) * 100), // Ensure integer in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      return res.status(500).json({ success: false, message: "Order creation failed" });
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Razorpay Order Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify Payment
export const verifyRazorpayPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      planName,
      domainId,
      domainName,
      amount
    } = req.body;

    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Save Payment in DB
      const payment = await Payment.create({
        userId: req.user._id,
        userName: req.user.name,
        userEmail: req.user.email,
        userPhone: req.user.phone,
        domainId,
        domainName,
        planName,
        amount,
        paymentMethod: "Razorpay",
        transactionId: razorpay_payment_id,
        status: "pending", // Requires admin approval
      });

      // Update Business Payment Status to pending
      const business = await Business.findById(domainId);
      if (business) {
        business.paymentStatus = "pending";
        await business.save();
      }

      res.status(200).json({
        success: true,
        message: "Payment successful! Awaiting admin approval to go live.",
        payment,
      });
    } else {
      res.status(400).json({ success: false, message: "Invalid Signature" });
    }
  } catch (error) {
    console.error("Razorpay Verification Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
