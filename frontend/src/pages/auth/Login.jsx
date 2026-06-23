import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { loginUser, verifyLoginOTP } from "../../services/auth.service";
import { FiMail, FiLock, FiArrowRight, FiShield, FiCheckCircle, FiChevronLeft, FiPhoneCall } from "react-icons/fi";

export default function Login() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Step 1: Credentials, Step 2: OTP
  const [form, setForm] = useState({ email: "", password: "", otp: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const userString = localStorage.getItem("user");
    let role = 'user';
    if (userString) {
      try {
        const user = JSON.parse(userString);
        role = user?.role || 'user';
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

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await loginUser({ email: form.email, password: form.password });
      
      if (res.data.requiresOTP) {
        setStep(2);
      } else {
        // Direct login fallback if OTP is disabled/skipped in backend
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
      }
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const res = await verifyLoginOTP({ email: form.email, otp: form.otp });
      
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
      alert(err.response?.data?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-900 font-sans text-white selection:bg-violet-500/30 overflow-hidden relative">
      
      {/* Dynamic Mesh Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[140px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse pointer-events-none delay-700" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-rose-500/5 rounded-full blur-[160px] pointer-events-none" />

      {/* LEFT COLUMN: Premium Auth Form Card */}
      <div className="relative flex w-full flex-col justify-center px-6 py-12 md:w-[45%] lg:px-16 xl:px-24 overflow-y-auto bg-slate-950/80 backdrop-blur-xl border-r border-slate-800/60 z-10">
        
        <div className="w-full max-w-md mx-auto">
          
          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3.5 mb-12 cursor-pointer group">
            <div className="h-11 w-11 bg-gradient-to-br from-violet-500 via-cyan-400 to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform duration-300">
              <span className="text-white font-black text-2xl">G</span>
            </div>
            <h1 className="text-2xl font-black tracking-tight text-white group-hover:text-violet-400 transition-colors">
              BoostSite <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Prime</span>
            </h1>
          </div>

          {step === 1 ? (
            /* ================= STEP 1: CREDENTIALS ================= */
            <div className="animate-in fade-in slide-in-from-left-4 duration-500">
              <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Welcome Back</h2>
                <p className="text-slate-400 text-sm font-medium">
                  Enter your credentials to verify your account with a secure login code.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-6">
                
                {/* Email input */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-300 mb-2.5">
                    Email Address
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                      <FiMail className="h-5 w-5 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
                    </div>
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      className="w-full rounded-2xl bg-slate-900 border border-slate-800/80 pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none transition-all duration-300 shadow-sm hover:border-slate-700 font-medium text-sm"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                </div>

                {/* Password input */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-300">
                      Password
                    </label>
                    <Link to="/forgot-password" className="text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors">
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4.5 flex items-center pointer-events-none">
                      <FiLock className="h-5 w-5 text-slate-500 group-focus-within:text-violet-400 transition-colors" />
                    </div>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      className="w-full rounded-2xl bg-slate-900 border border-slate-800/80 pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none transition-all duration-300 shadow-sm hover:border-slate-700 font-medium text-sm"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center py-4 px-4 border border-transparent text-sm font-black rounded-2xl text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-all duration-300 shadow-lg shadow-violet-600/20 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed mt-8 cursor-pointer"
                >
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Verifying Credentials...</span>
                    </div>
                  ) : (
                    <span className="flex items-center gap-2">
                      Request Secure OTP <FiArrowRight className="text-lg" />
                    </span>
                  )}
                </button>

              </form>

              {/* Navigation to signup */}
              <p className="text-center text-sm text-slate-400 mt-8 font-medium">
                Don't have an account?{" "}
                <Link to="/signup" className="font-black text-violet-400 hover:text-violet-300 transition-colors">
                  Create free account
                </Link>
              </p>
            </div>
          ) : (
            /* ================= STEP 2: LOGIN OTP VERIFICATION ================= */
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <button 
                type="button" 
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors mb-6 cursor-pointer"
              >
                <FiChevronLeft className="text-sm" /> Back to Login details
              </button>

              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold mb-3 uppercase tracking-wider">
                  <FiShield /> Two-Factor Active
                </div>
                <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Security Code</h2>
                <p className="text-slate-400 text-sm font-medium">
                  We have sent a 6-digit OTP verification code to <span className="text-violet-400 font-bold">{form.email}</span>.
                </p>
              </div>

              <form onSubmit={handleVerifyOTP} className="space-y-6">
                
                {/* OTP code input */}
                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-slate-300 mb-4 text-center">
                    Enter Verification Code
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="• • • • • •"
                    className="w-full rounded-2xl bg-slate-900 border border-slate-800 py-4.5 text-center text-3xl font-black tracking-[0.4em] text-white placeholder-slate-700 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10 focus:outline-none transition-all duration-300 shadow-sm"
                    value={form.otp}
                    onChange={(e) => setForm({ ...form, otp: e.target.value.replace(/\D/g, '') })}
                  />
                </div>

                {/* Verify Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center py-4 px-4 border border-transparent text-sm font-black rounded-2xl text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 transition-all duration-300 shadow-lg shadow-violet-600/20 active:scale-[0.98] disabled:opacity-75 disabled:cursor-not-allowed mt-8 cursor-pointer"
                >
                  {loading ? (
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Completing secure login...</span>
                    </div>
                  ) : (
                    <span className="flex items-center gap-2">
                      Verify & Log In <FiCheckCircle className="text-lg" />
                    </span>
                  )}
                </button>

                {/* Resend Helper */}
                <button
                  type="button"
                  onClick={handleLoginSubmit}
                  className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-300 transition-colors mt-4 cursor-pointer"
                >
                  Didn't receive the email? Resend verification OTP
                </button>

              </form>
            </div>
          )}

        </div>

        {/* Support Helper Contact Footer */}
        <div className="absolute bottom-6 left-6 right-6">
          <div className="flex items-center justify-between border-t border-slate-900 pt-6">
            <p className="text-[11px] font-medium text-slate-500">Secure 256-bit SSL encrypted system</p>
            <a href="tel:+9100000000" className="inline-flex items-center gap-1.5 text-xs font-bold text-violet-400 hover:text-violet-300 transition-colors">
              <FiPhoneCall /> Support
            </a>
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Splendid Visual Cinematic Panel */}
      <div className="hidden md:flex md:w-[55%] relative items-center justify-center overflow-hidden">
        
        {/* Cinematic Backdrop Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80"
            alt="BoostSite Abstract Art"
            className="w-full h-full object-cover scale-105 opacity-60 animate-[float_15s_ease-in-out_infinite]"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-slate-950/20 via-slate-950/60 to-slate-950" />
          <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/10 via-transparent to-cyan-500/10" />
        </div>

        {/* Ambient floating blur items */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-violet-500/10 rounded-full blur-[100px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-400/10 rounded-full blur-[100px] animate-pulse pointer-events-none" />

        {/* Premium Floating Glassmorphic Box */}
        <div className="relative z-10 p-10 max-w-md text-left backdrop-blur-md bg-slate-900/40 rounded-3xl border border-white/10 shadow-2xl mx-12">
          
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center mb-6 shadow-lg shadow-violet-500/20">
            <FiShield className="text-white text-2xl" />
          </div>

          <h2 className="text-3xl font-black text-white mb-4 leading-snug tracking-tight">
            Double the security.<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-300 to-rose-400 font-extrabold">Zero the compromises.</span>
          </h2>

          <p className="text-slate-300 text-sm leading-relaxed font-medium mb-8">
            Your BoostSite console is now fortified with high-grade Two-Factor Authentication. Instant email verification ensures your online empire remains completely secure.
          </p>

          {/* Social validation block */}
          <div className="flex items-center gap-4 border-t border-slate-800/60 pt-6">
            <div className="flex -space-x-3">
              {[34, 47, 63].map((num, i) => (
                <img 
                  key={i} 
                  className="w-9 h-9 rounded-full border-2 border-slate-950 shadow-md" 
                  src={`https://i.pravatar.cc/100?img=${num}`} 
                  alt="Professional avatar" 
                />
              ))}
              <div className="w-9 h-9 rounded-full border-2 border-slate-950 bg-violet-950/80 flex items-center justify-center text-[10px] font-black text-violet-400">+2k</div>
            </div>
            <span className="text-xs font-bold text-slate-400">Leading developers trust BoostSite</span>
          </div>

        </div>

      </div>

    </div>
  );
}
