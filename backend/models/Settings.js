import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema({
  upiId: { type: String, default: "" },
  bankName: { type: String, default: "" },
  accountNumber: { type: String, default: "" },
  ifscCode: { type: String, default: "" },
  qrCodeImage: { type: String, default: "" },
  razorpayKeyId: { type: String, default: "" },
  supportEmail: { type: String, default: "" },
  supportPhone: { type: String, default: "" },
}, { timestamps: true });

export default mongoose.model("Settings", SettingsSchema);
