import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  domainId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Business", // Assuming Business model holds the domain/website data
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  userEmail: {
    type: String,
    required: true,
  },
  userPhone: {
    type: String,
    default: "",
  },
  domainName: {
    type: String,
    required: true,
  },
  planName: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  paymentMethod: {
    type: String,
    required: true, // e.g. "UPI", "Bank Transfer"
  },
  transactionId: {
    type: String,
    required: true,
  },
  paymentProofImage: {
    type: String,
  },
  status: {
    type: String,
    enum: ["pending", "paid", "rejected"],
    default: "pending",
  },
  rejectionReason: {
    type: String,
    default: "",
  },
  approvedAt: {
    type: Date,
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
}, { timestamps: true });

export default mongoose.model("Payment", PaymentSchema);
