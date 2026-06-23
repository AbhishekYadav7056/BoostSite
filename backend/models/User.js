import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String, required: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isVerified: { type: Boolean, default: false },
  onboardingCompleted: { type: Boolean, default: false },
  businessName: { type: String },
  category: { type: String },
  domain: { type: String },
  plan: { type: String, default: 'free' },
  paymentStatus: { type: String, default: 'free' }
}, { timestamps: true });

export default mongoose.model("User", userSchema);