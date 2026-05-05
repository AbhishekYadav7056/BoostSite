import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom"; // Link yahan import kiya gaya hai
import { loginUser } from "../../services/auth.service";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);

  // Check if user is already logged in
useEffect(() => {
  const token = localStorage.getItem("token");

  if (!token) return;

  const userString = localStorage.getItem("user");
  let role = 'user';
  if (userString) {
      try {
          role = JSON.parse(userString).role || 'user';
      } catch (e) {}
  }

  const onboardingCompleted = localStorage.getItem("onboardingCompleted") === "true";

  if (role === 'admin') {
    navigate("/admin-dashboard");
  } else if (onboardingCompleted) {
    navigate("/dashboard");
  } else {
    navigate("/welcome");
  }
}, [navigate]);

const handleLogin = async (e) => {
  e.preventDefault();

  try {
    setLoading(true);

    const res = await loginUser(form);

    localStorage.setItem("token", res.data.token);

    localStorage.setItem("user", JSON.stringify(res.data.user)); 

    if (res.data.user.role === 'admin') {
      navigate("/admin-dashboard");
    } else if (res.data.user.onboardingCompleted) {
      localStorage.setItem("onboardingCompleted", "true");
      navigate("/dashboard");
    } else {
      localStorage.setItem("onboardingCompleted", "false");
      navigate("/welcome");
    }

  } catch (err) {
    alert(err.response?.data?.message || "Login failed");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="flex h-screen w-full bg-[#FFFCF5] font-sans text-gray-900 selection:bg-sky-500/30">
      
      {/* LEFT PANEL: Light Yellowish Background */}
      <div className="relative flex w-full flex-col justify-center px-8 md:w-[45%] lg:px-16 xl:px-24 overflow-hidden bg-[#FFFCF5]">
        
        {/* Ambient warm blur effects */}
        <div className="absolute -left-20 -top-20 h-[400px] w-[400px] rounded-full bg-sky-300/40 mix-blend-multiply blur-[120px] pointer-events-none"></div>
        <div className="absolute -bottom-20 -right-20 h-[400px] w-[400px] rounded-full bg-sky-400/30 mix-blend-multiply blur-[120px] pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-md mx-auto">
          
          {/* Header */}
          <div className="mb-10 text-left">
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-2">
              GoTech
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              Welcome back! Please enter your details to sign in.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* Email Field */}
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
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <svg className="h-5 w-5 text-gray-400 group-focus-within:text-sky-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  required
                  className="w-full rounded-xl bg-white border border-sky-200/60 pl-11 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 focus:outline-none transition-all duration-300 shadow-sm"
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              
              {/* Remember me & Forgot Password */}
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center">
                  <input id="remember" type="checkbox" className="h-4 w-4 rounded border-gray-300 bg-white text-sky-500 focus:ring-sky-500 cursor-pointer" />
                  <label htmlFor="remember" className="ml-2 block text-sm text-gray-600 cursor-pointer hover:text-gray-900 transition-colors">
                    Remember me
                  </label>
                </div>
                {/* Fixed: Link to Forgot Password page */}
                <Link to="/forgot-password" className="text-sm font-medium text-sky-600 hover:text-sky-700 transition-colors">
                  Forgot password?
                </Link>
              </div>
            </div>

            {/* Submit Button */}
            <button
              disabled={loading}
              className="group relative w-full flex justify-center items-center py-3.5 px-4 border border-transparent text-sm font-semibold rounded-xl text-white bg-gradient-to-r from-sky-500 to-orange-500 hover:from-sky-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:ring-offset-[#FFFCF5] transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transform hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </>
              ) : (
                "Sign In to GoTech"
              )}
            </button>

            {/* Added: Link to Register/Signup page */}
            <p className="text-center text-sm text-gray-500 mt-6">
              Don't have an account?{" "}
              <Link to="/signup" className="font-bold text-sky-600 hover:text-sky-700 transition-colors">
                Create account
              </Link>
            </p>

          </form>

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
          {/* Gradient Overlay for blending */}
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
            The intelligent platform to manage, analyze, and accelerate your business processes securely. Experience the difference today.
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
  );
}
