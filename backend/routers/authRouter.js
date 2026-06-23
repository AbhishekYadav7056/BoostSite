import express from "express";
import {
  register,
  verifyOTP,
  login,
  verifyLoginOTP,
  logout,
  profile,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";
import { completeOnboarding } from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  registerValidation,
  loginValidation,
  otpValidation,
} from "../validations/authValidation.js";

const router = express.Router();

router.post("/register", registerValidation, validate, register);
router.post("/verify-otp", otpValidation, validate, verifyOTP);
router.post("/login", loginValidation, validate, login);
router.post("/verify-login-otp", verifyLoginOTP);

router.post("/logout", logout);
router.put("/complete-onboarding", protect, completeOnboarding);

router.get("/profile", protect, profile);

router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;