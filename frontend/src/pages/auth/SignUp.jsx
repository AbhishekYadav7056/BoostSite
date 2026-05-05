import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom"; // Link imported for navigation
// Dhyan dein: Yahan sirf registerUser aur verifyOTP import kiya gaya hai
import { registerUser, verifyOTP } from "../../services/auth.service.js";

export default function SignUp() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", password: "", otp: "" });
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in (token exists in localStorage)
  useEffect(() => {
    const token = localStorage.getItem("token");
    const onboardingCompleted = localStorage.getItem("onboardingCompleted") === "true";
    if (token) {
      if (onboardingCompleted) {
        navigate("/dashboard");
      } else {
        navigate("/welcome");
      }
    }
  }, [navigate]);
  // STEP 1: Pehle details dalne par /register call hoga, jo OTP send karega
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // API call to /register
      await registerUser({
         name: form.fullName,
        email: form.email,
        phone: form.phone,
        password: form.password
      });
      
      alert("Registration initiated! An OTP has been sent to your email.");
      setStep(2); // OTP wale UI par switch karein
    } catch (err) {
      alert(err.response?.data?.message || "Failed to register. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: OTP aane ke baad jab user OTP dalega toh /verify-otp call hoga
  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // API call to /verify-otp
      const res = await verifyOTP({
        email: form.email,
        otp: form.otp
      });
      
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user)); 
      
      // Navigate to welcome if this is a new signup
      localStorage.setItem("onboardingCompleted", "false");
      navigate("/welcome");
    } catch (err) {
  console.log("Backend Error =>", err.response?.data);
  alert(JSON.stringify(err.response?.data));
}finally {
      setLoading(false);
    }
  };

  return (
    <div> 
    <div className="flex h-screen w-full bg-[#FFFCF5] font-sans text-gray-900 selection:bg-sky-500/30">
      
      {/* LEFT PANEL: Light Yellowish Background with Animation */}
      <div className="relative flex w-full flex-col justify-center px-8 md:w-[45%] lg:px-16 xl:px-24 overflow-hidden bg-[#FFFCF5]">
        
        {/* Animated Background Blobs */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-[20%] -left-[10%] w-[70vw] md:w-[40vw] h-[70vw] md:h-[40vw] rounded-full bg-gradient-to-br from-sky-300/50 to-sky-200/50 mix-blend-multiply blur-[80px] animate-[spin_15s_linear_infinite]"></div>
          <div className="absolute -bottom-[20%] -right-[10%] w-[80vw] md:w-[50vw] h-[80vw] md:h-[50vw] rounded-full bg-gradient-to-tl from-sky-400/40 to-orange-300/40 mix-blend-multiply blur-[100px] animate-[spin_20s_linear_infinite_reverse]"></div>
        </div>

        <div className="relative z-10 w-full max-w-md mx-auto mb-20">
          
          {/* Header */}
          <div className="mb-10 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">
              GoTech
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              {step === 1 
                ? "Create your account to get started." 
                : "We've sent a verification code to your email."}
            </p>
          </div>

          {step === 1 ? (
            /* ================= STEP 1: REGISTRATION FORM ================= */
            <form onSubmit={handleRegister} className="space-y-5">
              
              {/* Name Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400 group-focus-within:text-sky-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="John Doe"
                    required
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-xl bg-white/90 backdrop-blur-md border border-sky-200/80 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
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
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-xl bg-white/90 backdrop-blur-md border border-sky-200/80 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
                  />
                </div>
              </div>

              {/* Phone Field */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400 group-focus-within:text-sky-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    required
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-xl bg-white/90 backdrop-blur-md border border-sky-200/80 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
                  />
                </div>
              </div>

              {/* Password Field */}
<div>
  <label className="block text-sm font-semibold text-gray-700 mb-2">
    Password
  </label>

  <div className="relative group">
    {/* Lock Icon */}
    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
      <svg
        className="h-5 w-5 text-gray-400 group-focus-within:text-sky-500 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        />
      </svg>
    </div>

    <input
      type="password"
      placeholder="••••••••"
      required
      minLength={6}
      onChange={(e) =>
        setForm({ ...form, password: e.target.value })
      }
      className="w-full rounded-xl bg-white/90 backdrop-blur-md border border-sky-200/80 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none transition-all duration-300 shadow-sm hover:shadow-md"
    />
  </div>

  {/* Password Rules */}
  <p className="text-xs text-gray-500 mt-2">
    Password must be at least 6 characters long.
  </p>

  {/* Strength UI */}
  {form.password && (
    <div className="mt-3">
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            form.password.length < 6
              ? "w-1/3 bg-red-500"
              : form.password.length < 8
              ? "w-2/3 bg-sky-500"
              : "w-full bg-green-500"
          }`}
        ></div>
      </div>

      <p
        className={`text-sm mt-1 font-medium ${
          form.password.length < 6
            ? "text-red-500"
            : form.password.length < 8
            ? "text-sky-600"
            : "text-green-600"
        }`}
      >
        {form.password.length < 6
          ? "Weak Password"
          : form.password.length < 8
          ? "Medium Password"
          : "Strong Password"}
      </p>
    </div>
  )}
</div>

              {/* Send OTP Button */}
              <button
                type="submit"
                disabled={loading}
                className="group w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-sky-500 to-orange-500 hover:from-sky-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-[#FFFCF5] transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] transform hover:-translate-y-0.5 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Sending OTP..." : "Create Account & Send OTP"}
              </button>
              
              <p className="text-center text-sm text-gray-500 mt-6">
                Already have an account? <Link to="/" className="font-bold text-sky-600 hover:text-sky-700 transition-colors">Sign in</Link>
              </p>

            </form>

          ) : (

            /* ================= STEP 2: OTP VERIFICATION ================= */
            <form onSubmit={handleVerify} className="space-y-6">
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-4 text-center">
                  Enter 6-digit OTP
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="• • • • • •"
                    required
                    maxLength={6}
                    onChange={(e) => setForm({ ...form, otp: e.target.value })}
                    className="w-full rounded-xl bg-white/90 backdrop-blur-md border border-sky-200/80 py-4 text-center text-2xl font-bold tracking-[0.5em] text-gray-900 placeholder-gray-300 focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 focus:outline-none transition-all duration-300 shadow-inner"
                  />
                </div>
              </div>
                  
              <div className="flex flex-col gap-3">
                {/* Verify & Create Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="group w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-rose-500 to-teal-500 hover:from-rose-600 hover:to-teal-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500 focus:ring-offset-[#FFFCF5] transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? "Verifying..." : "Verify & Complete Signup"}
                </button>
                
                {/* Back / Change Email option */}
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full py-3 text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Change Email Address
                </button>
              </div>

            </form>
          )}

        </div>

        {/* LEFT BOTTOM: Prominent Clickable 'Call Us' Box */}
        <div className="absolute bottom-6 left-6 md:left-10 z-50">
          <a href="tel:+18001234567" className="group flex items-center gap-4 p-2 pr-5 bg-white/95 backdrop-blur-md border border-sky-200 shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-full hover:shadow-[0_8px_30px_rgba(245,158,11,0.25)] hover:border-sky-400 transition-all duration-300 cursor-pointer transform hover:-translate-y-1">
            <div className="h-12 w-12 rounded-full bg-gradient-to-r from-green-400 to-rose-500 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform duration-300">
              <svg className="w-6 h-6 animate-[pulse_2s_ease-in-out_infinite]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-0.5">Need Help? Call Us</span>
              <span className="text-base font-black text-gray-900 tracking-tight">+1 (800) 123-4567</span>
            </div>
          </a>
        </div>

      </div>

      {/* RIGHT PANEL: Image with Overlay */}
      <div className="hidden md:flex md:w-[55%] relative items-center justify-center overflow-hidden">
        
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=1200&q=80"
            alt="Dashboard aesthetic"
            className="w-full h-full object-cover opacity-90 scale-105 transform hover:scale-100 transition-transform duration-[10000ms] ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-transparent via-[#FFFCF5]/30 to-[#FFFCF5]"></div>
        </div>
        
        {/* Floating Glass Card */}
        <div className="relative z-10 p-10 max-w-lg text-left backdrop-blur-md bg-white/40 rounded-3xl border border-white/50 shadow-2xl mx-12">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-sky-400 to-orange-500 flex items-center justify-center mb-6 shadow-lg shadow-sky-500/30">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4 leading-snug">
            Streamline operations with <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-orange-600">GoTech</span>
          </h2>
          <p className="text-gray-700 text-base leading-relaxed font-medium">
            Join thousands of professionals on the intelligent platform to manage, analyze, and accelerate your business processes securely.
          </p>
          
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-3">
              <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=1" alt="User" />
              <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=2" alt="User" />
              <img className="w-10 h-10 rounded-full border-2 border-white" src="https://i.pravatar.cc/100?img=3" alt="User" />
              <div className="w-10 h-10 rounded-full border-2 border-white bg-orange-100 flex items-center justify-center text-xs font-bold text-orange-600">+2k</div>
            </div>
            <span className="text-sm font-semibold text-gray-700">Professionals trust us</span>
          </div>
        </div>

      </div>
    </div>
    </div>
  );
}
