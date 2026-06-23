import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { forgotPassword } from "../../services/auth.service";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Backend call to send OTP to email
      await forgotPassword({ email });
      
      // Navigate to reset password and pass the email via router state
      navigate("/reset-password", { state: { email } });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send reset OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full bg-[#FFFCF5] font-sans text-gray-900 selection:bg-sky-500/30">
      
      <div className="relative flex w-full flex-col justify-center px-8 md:w-[45%] lg:px-16 xl:px-24 overflow-hidden bg-[#FFFCF5]">
        <div className="absolute -left-20 -top-20 h-[400px] w-[400px] rounded-full bg-sky-300/40 mix-blend-multiply blur-[120px] pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 h-[400px] w-[400px] rounded-full bg-sky-400/30 mix-blend-multiply blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-md mx-auto">
          <div className="mb-10 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">
              Forgot <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-orange-500">Password?</span>
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              No worries! Enter your email address and we will send you an OTP to reset your password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400 group-focus-within:text-sky-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                  </svg>
                </div>
                <input
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl bg-white border border-sky-200/60 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none transition-all duration-300 shadow-sm"
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <button
              disabled={loading}
              className="group relative w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-sky-500 to-orange-500 hover:from-sky-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-[#FFFCF5] transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
            >
              {loading ? "Sending OTP..." : "Send Reset OTP"}
            </button>
            
            <p className="text-center text-sm text-gray-500 mt-6">
              Remembered your password? <button type="button" onClick={() => navigate('/login')} className="font-bold text-sky-600 hover:text-sky-700 transition-colors">Back to Login</button>
            </p>
          </form>
        </div>
      </div>

      <div className="hidden md:flex md:w-[55%] relative items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80" alt="Dashboard aesthetic" className="w-full h-full object-cover opacity-90 scale-105 transform hover:scale-100 transition-transform duration-[10000ms] ease-out" />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#FFFCF5]/30 to-[#FFFCF5]"></div>
        </div>
        <div className="relative z-10 p-10 max-w-lg text-left backdrop-blur-md bg-white/40 rounded-3xl border border-white/50 shadow-2xl mx-12">
           <h2 className="text-3xl font-bold text-gray-900 mb-4 leading-snug">
            Securely recover your account with <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-orange-600">BoostSite</span>
          </h2>
          <p className="text-gray-700 text-base leading-relaxed font-medium">
            Your data's security is our top priority. Reset your password seamlessly and securely.
          </p>
        </div>
      </div>
    </div>
  );
}
