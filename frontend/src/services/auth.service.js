import axios from "axios";

const API = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || "http://localhost:5000") + "/api/auth",
  withCredentials: true,
});

export const registerUser = (data) => {
  return API.post("/register", data);
};

export const verifyOTP = (data) => {
  return API.post("/verify-otp", data);
};

export const loginUser = (data) => {
  return API.post("/login", data);
};

export const verifyLoginOTP = (data) => {
  return API.post("/verify-login-otp", data);
};

export const logoutUser = () => {
  return API.post("/logout");
};

export const getProfile = () => {
  return API.get("/profile");
};

export const completeOnboarding = () => {
  return API.put("/complete-onboarding");
};

export const forgotPassword = (data) => {
  return API.post("/forgot-password", data);
};

export const resetPassword = (data) => {
  return API.post("/reset-password", data);
};