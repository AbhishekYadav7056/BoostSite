import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { resetPassword } from "../../services/auth.service";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Extract email from navigation state
  const [email] = useState(location.state?.email || "");
  const [form, setForm] = useState({ otp: "", newPassword: "" });
  const [loading, setLoading] = useState(false);

  // Security check: if no email in state, send them back to forgot password
  useEffect(() => {
    if (!email) {
      alert("Please enter your email first to receive the OTP.");
      navigate("/forgot-password");
    }
  }, [email, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      await resetPassword({ email, otp: form.otp, newPassword: form.newPassword });
      alert("Password reset successfully! Please login with your new password.");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reset password.");
    } finally {
      setLoading(false);
    }
  };

  if (!email) return null; // Wait for redirect if accessed without email

  return (
    <div className="flex h-screen w-full bg-[#FFFCF5] font-sans text-gray-900 selection:bg-sky-500/30">
      
      <div className="relative flex w-full flex-col justify-center px-8 md:w-[45%] lg:px-16 xl:px-24 overflow-hidden bg-[#FFFCF5]">
        <div className="absolute -left-20 -top-20 h-[400px] w-[400px] rounded-full bg-sky-300/40 mix-blend-multiply blur-[120px] pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 h-[400px] w-[400px] rounded-full bg-sky-400/30 mix-blend-multiply blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-md mx-auto">
          <div className="mb-10 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">
              Create New <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-teal-500">Password</span>
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              We've sent a 6-digit OTP to <strong>{email}</strong>. Enter it below along with your new password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* OTP Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                6-Digit OTP
              </label>
              <input
                type="text"
                placeholder="• • • • • •"
                maxLength={6}
                required
                className="w-full rounded-xl bg-white border border-sky-200/60 p-4 text-center text-xl font-bold tracking-[0.5em] text-gray-900 placeholder-gray-300 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none transition-all duration-300 shadow-sm"
                onChange={(e) => setForm({ ...form, otp: e.target.value })}
              />
            </div>

            {/* New Password Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                New Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400 group-focus-within:text-rose-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  placeholder="Enter new password"
                  required
                  className="w-full rounded-xl bg-white border border-sky-200/60 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-rose-400 focus:ring-2 focus:ring-rose-400/20 focus:outline-none transition-all duration-300 shadow-sm"
                  onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                />
              </div>
            </div>

            {/* Submit Button (Green Theme for Success/Reset) */}
            <button
              disabled={loading}
              className="group relative w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-rose-500 to-teal-500 hover:from-rose-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 focus:ring-offset-[#FFFCF5] transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
            >
              {loading ? "Resetting..." : "Save New Password"}
            </button>
            
          </form>
        </div>
      </div>

      <div className="hidden md:flex md:w-[55%] relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80" alt="Dashboard aesthetic" className="w-full h-full object-cover opacity-90 scale-105 transform hover:scale-100 transition-transform duration-[10000ms] ease-out" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#FFFCF5]/30 to-[#FFFCF5]"></div>
        </div>
      </div>
    </div>
  );
}
