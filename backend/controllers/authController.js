import User from "../models/User.js";
import OTP from "../models/OTP.js";
import Business from "../models/Business.js";
import bcrypt from "bcryptjs";
import sendEmail from "../utils/sendEmail.js";
import { generateToken } from "../utils/generateToken.js";

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    let user = await User.findOne({ email });

    if (user) {
      if (user.isVerified) {
        return res.status(400).json({ message: "User already exists" });
      }
      // Update password if user exists but isn't verified
      const hashed = await bcrypt.hash(password, 10);
      user.password = hashed;
      user.name = name;
      user.phone = phone;
      await user.save();
    } else {
      const hashed = await bcrypt.hash(password, 10);
      user = await User.create({
        name,
        email,
        phone,
        password: hashed,
      });
    }

    // OTP generate
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    await OTP.create({
      email,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
    });

    try {
        await sendEmail(
          email,
          "Your BoostSite Verification Code",
          `Hello,

      Thank you for choosing BoostSite.

      Your One-Time Password (OTP) for verification is:

      ${otp}

      This code is valid for 10 minutes.

      Please do not share this code with anyone for security reasons.

      If you did not request this code, please ignore this email.

      Regards,
      BoostSite Team

      ©  .BoostSite All rights reserved.`
        );
    } catch (emailError) {
        console.error("Failed to send OTP email:", emailError);
        return res.status(500).json({ message: "Failed to send OTP email. Please check your email configuration." });
    }

    res.json({ message: "OTP sent to email" });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: "Internal Server Error during registration" });
  }
};

// VERIFY OTP
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Invalid OTP format" });
    }

    const record = await OTP.findOne({ email, otp });

    if (!record || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    await User.updateOne({ email }, { isVerified: true });
    await OTP.deleteMany({ email });

    const user = await User.findOne({ email });
    const token = generateToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
    });

    res.json({
      message: "Email verified successfully",
      token,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted
      }
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    res.status(500).json({ message: "Internal Server Error during OTP verification" });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user)
      return res.status(400).json({ message: "User not found" });

    if (!user.isVerified)
      return res.status(400).json({ message: "Verify email first" });

    const match = await bcrypt.compare(password, user.password);

    if (!match)
      return res.status(400).json({ message: "Invalid password" });

    // Generate login OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Delete any existing OTP for this email to avoid duplicates/confusion
    await OTP.deleteMany({ email });

    await OTP.create({
      email,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000, // valid for 10 mins
    });

    try {
        await sendEmail(
          email,
          "BoostSite Secure Login - OTP Verification",
          `Hello ${user.name},

          You requested to sign in to BoostSite Prime.

          Your Secure One-Time Password (OTP) for login verification is:

          ${otp}

          This code is valid for 10 minutes.

          Please do not share this code with anyone for security reasons.

          If you did not request this login, please change your password immediately.

          Regards,
          BoostSite Team

          © BoostSite Prime. All rights reserved.`
        );
    } catch (emailError) {
        console.error("Failed to send login OTP email:", emailError);
        return res.status(500).json({ message: "Failed to send login verification email. Please check your email configuration." });
    }

    res.json({
      success: true,
      requiresOTP: true,
      email: user.email,
      message: "Login verification code sent to your email"
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Internal Server Error during login" });
  }
};

// VERIFY LOGIN OTP
export const verifyLoginOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Invalid OTP format" });
    }

    const record = await OTP.findOne({ email, otp });

    if (!record || record.expiresAt < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Clean up OTP records for this email
    await OTP.deleteMany({ email });

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const token = generateToken(user._id);

    res.cookie("token", token, {
      httpOnly: true,
      secure: false,
    });

    res.json({
      success: true,
      message: "Logged in successfully",
      token,
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        onboardingCompleted: user.onboardingCompleted
      }
    });
  } catch (error) {
    console.error("Verify Login OTP Error:", error);
    res.status(500).json({ message: "Internal Server Error during OTP verification" });
  }
};

// LOGOUT
export const logout = (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
};

// PROFILE
export const profile = (req, res) => {
  res.json(req.user);
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  const user = await User.findOne({ email });
  if (!user)
    return res.status(400).json({ message: "User not found" });

  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  await OTP.create({
    email,
    otp,
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  await sendEmail(email, "Reset Password OTP", `OTP: ${otp}`);

  res.json({ message: "OTP sent" });
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const record = await OTP.findOne({ email, otp });

  if (!record || record.expiresAt < Date.now()) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  const hashed = await bcrypt.hash(newPassword, 10);

  await User.updateOne({ email }, { password: hashed });
  await OTP.deleteMany({ email });

  res.json({ message: "Password reset successful" });
};
export const completeOnboarding = async (req, res) => {
  try {
    const userId = req.user.id || req.user._id; // token se aayega

    const { businessName, category, domain } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.onboardingCompleted = true;
    user.businessName = businessName;
    user.category = category;
    user.domain = domain;

    await user.save();

    // Create Business document so Dashboard picks it up immediately
    // Domain should ideally just be the slug for the Business model
    const domainSlug = domain.replace('.boostsite.com', '');
    
    let business = await Business.findOne({ userId });
    if (!business) {
        business = new Business({
            userId,
            businessName,
            category,
            domainName: domainSlug
        });
        await business.save();
    } else {
        business.businessName = businessName;
        business.category = category;
        business.domainName = domainSlug;
        await business.save();
    }

    res.json({
      success: true,
      message: "Onboarding completed"
    });

  } catch (error) {
    console.error("Complete onboarding error:", error);
    res.status(500).json({
      message: "Server error"
    });
  }
};