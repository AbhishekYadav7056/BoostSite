import Payment from "../models/Payment.js";
import Business from "../models/Business.js";

export const createPayment = async (req, res) => {
  try {
    const {
      domainId,
      domainName,
      planName,
      amount,
      paymentMethod,
      transactionId,
    } = req.body;

    if (
      !domainId ||
      !domainName ||
      !planName ||
      !amount ||
      !paymentMethod ||
      !transactionId
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Payment proof image is required",
      });
    }

    const payment = await Payment.create({
      userId: req.user._id,
      domainId,
      userName: req.user.name,
      userEmail: req.user.email,
      userPhone: req.user.phone,
      domainName,
      planName,
      amount,
      paymentMethod,
      transactionId,
      paymentProofImage: `/uploads/paymentProofs/${req.file.filename}`,
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Payment submitted successfully. Waiting for admin approval.",
      payment,
    });
  } catch (error) {
    console.error("Create payment error:", error);
    res.status(500).json({
      success: false,
      message: "Payment submission failed",
    });
  }
};

export const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
    });
  }
};

export const getAllPayments = async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("userId", "name email")
      .populate("domainId")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch all payments",
    });
  }
};

export const approvePayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    payment.status = "paid";
    payment.approvedAt = new Date();
    payment.approvedBy = req.user._id;

    await payment.save();

    // Activate plan and make site live for 1 year
    const oneYearFromNow = new Date();
    oneYearFromNow.setFullYear(oneYearFromNow.getFullYear() + 1);

    await Business.findByIdAndUpdate(payment.domainId, {
      planName: payment.planName,
      paymentStatus: "paid",
      isLive: true,
      status: "live",
      planActivatedAt: new Date(),
      planExpiresAt: oneYearFromNow
    });

    res.status(200).json({
      success: true,
      message: "Payment approved successfully",
      payment,
    });
  } catch (error) {
    console.error("Approve payment error:", error);
    res.status(500).json({
      success: false,
      message: "Payment approval failed",
    });
  }
};

export const rejectPayment = async (req, res) => {
  try {
    const { rejectionReason } = req.body;

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found",
      });
    }

    payment.status = "rejected";
    payment.rejectionReason = rejectionReason || "Payment rejected by admin";

    await payment.save();

    res.status(200).json({
      success: true,
      message: "Payment rejected successfully",
      payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Payment rejection failed",
    });
  }
};
