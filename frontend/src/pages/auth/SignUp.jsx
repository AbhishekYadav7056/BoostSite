import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, verifyOTP } from "../../services/auth.service.js";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiShield,
  FiArrowRight,
  FiCheckCircle,
  FiChevronLeft,
  FiPhoneCall,
  FiAlertCircle,
} from "react-icons/fi";

export default function SignUp() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    otp: "",
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    const onboardingCompleted =
      localStorage.getItem("onboardingCompleted") === "true";

    if (token) {
      if (onboardingCompleted) {
        navigate("/dashboard");
      } else {
        navigate("/welcome");
      }
    }
  }, [navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage({ type: "", text: "" });

      await registerUser({
        name: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });

      showMessage("success", "OTP sent successfully. Please check your email.");
      setStep(2);
    } catch (err) {
      console.log("Register Error:", err.response?.data || err.message);

      showMessage(
        "error",
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();

    if (form.otp.length !== 6) {
      showMessage("error", "Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setMessage({ type: "", text: "" });

      const res = await verifyOTP({
        email: form.email.trim(),
        otp: form.otp.trim(),
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("onboardingCompleted", "false");

      navigate("/welcome");
    } catch (err) {
      console.log("OTP Error:", err.response?.data || err.message);

      showMessage(
        "error",
        err.response?.data?.message || "OTP verification failed. Try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordStatus = () => {
    if (!form.password) return null;

    if (form.password.length < 6) {
      return {
        width: "w-1/3",
        color: "bg-rose-500",
        text: "Weak password",
        textColor: "text-rose-400",
      };
    }

    if (form.password.length < 9) {
      return {
        width: "w-2/3",
        color: "bg-amber-400",
        text: "Medium password",
        textColor: "text-amber-400",
      };
    }

    return {
      width: "w-full",
      color: "bg-emerald-400",
      text: "Strong password",
      textColor: "text-emerald-400",
    };
  };

  const strength = passwordStatus();

  return (
    <main className="relative flex min-h-screen w-full overflow-hidden bg-slate-950 text-white">
      {/* Background effects */}
      <div className="absolute left-[-120px] top-[-120px] h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="absolute bottom-[-140px] right-[-120px] h-[460px] w-[460px] rounded-full bg-cyan-500/20 blur-[130px]" />
      <div className="absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-fuchsia-500/10 blur-[150px]" />

      {/* Left Form Section */}
      <section className="relative z-10 flex min-h-screen w-full items-center justify-center px-5 py-10 lg:w-[46%] lg:border-r lg:border-white/10 lg:bg-slate-950/70 lg:px-10 xl:px-16">
        <div className="w-full max-w-[460px]">
          {/* Logo */}
          <button
            type="button"
            onClick={() => navigate("/")}
            className="mb-9 flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-cyan-400 to-pink-500 shadow-lg shadow-violet-500/25">
              <span className="text-2xl font-black text-white">G</span>
            </div>

            <div className="text-left">
              <h1 className="text-2xl font-black tracking-tight">
                BoostSite{" "}
                <span className="bg-gradient-to-r from-violet-400 to-cyan-300 bg-clip-text text-transparent">
                  Prime
                </span>
              </h1>
              <p className="text-xs font-semibold text-slate-500">
                Build. Launch. Grow.
              </p>
            </div>
          </button>

          {/* Main Card */}
          <div className="rounded-[28px] border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-7">
            {message.text && (
              <div
                className={`mb-5 flex items-start gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${
                  message.type === "success"
                    ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                    : "border-rose-400/25 bg-rose-400/10 text-rose-300"
                }`}
              >
                {message.type === "success" ? (
                  <FiCheckCircle className="mt-0.5 shrink-0" />
                ) : (
                  <FiAlertCircle className="mt-0.5 shrink-0" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            {step === 1 ? (
              <>
                <div className="mb-7">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-violet-300">
                    <FiShield />
                    Secure Signup
                  </div>

                  <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                    Create your account
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Start your BoostSite journey with a verified account and secure
                    onboarding.
                  </p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                  {/* Full Name */}
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-300">
                      Full Name
                    </label>

                    <div className="group relative">
                      <FiUser className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-violet-300" />

                      <input
                        type="text"
                        name="fullName"
                        required
                        placeholder="Enter your name"
                        value={form.fullName}
                        onChange={handleInputChange}
                        autoComplete="name"
                        className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3.5 pl-12 text-sm font-semibold text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-300">
                      Email Address
                    </label>

                    <div className="group relative">
                      <FiMail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-violet-300" />

                      <input
                        type="email"
                        name="email"
                        required
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={handleInputChange}
                        autoComplete="email"
                        className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3.5 pl-12 text-sm font-semibold text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10"
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-300">
                      Phone Number
                    </label>

                    <div className="group relative">
                      <FiPhone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-violet-300" />

                      <input
                        type="tel"
                        name="phone"
                        required
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={handleInputChange}
                        autoComplete="tel"
                        className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3.5 pl-12 text-sm font-semibold text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="mb-2 block text-xs font-black uppercase tracking-wider text-slate-300">
                      Password
                    </label>

                    <div className="group relative">
                      <FiLock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-violet-300" />

                      <input
                        type="password"
                        name="password"
                        required
                        minLength={6}
                        placeholder="Create password"
                        value={form.password}
                        onChange={handleInputChange}
                        autoComplete="new-password"
                        className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-3.5 pl-12 text-sm font-semibold text-white outline-none transition-all placeholder:text-slate-600 hover:border-white/20 focus:border-violet-400 focus:ring-4 focus:ring-violet-400/10"
                      />
                    </div>

                    {strength && (
                      <div className="mt-3">
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className={`h-full rounded-full ${strength.width} ${strength.color} transition-all duration-500`}
                          />
                        </div>

                        <p
                          className={`mt-1.5 text-[11px] font-black uppercase tracking-wider ${strength.textColor}`}
                        >
                          {strength.text}
                        </p>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 px-5 py-4 text-sm font-black text-white shadow-lg shadow-violet-600/25 transition-all hover:scale-[1.01] hover:shadow-violet-600/35 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending OTP...
                      </>
                    ) : (
                      <>
                        Submit & Get OTP
                        <FiArrowRight className="text-lg" />
                      </>
                    )}
                  </button>
                </form>

                <p className="mt-6 text-center text-sm font-medium text-slate-400">
                  Already have an account?{" "}
                  <Link
                    to="/login"
                    className="font-black text-violet-300 transition hover:text-cyan-300"
                  >
                    Sign in
                  </Link>
                </p>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setMessage({ type: "", text: "" });
                  }}
                  className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-slate-400 transition hover:text-white"
                >
                  <FiChevronLeft />
                  Back to signup
                </button>

                <div className="mb-7">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-cyan-300">
                    <FiShield />
                    Email Verification
                  </div>

                  <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                    Verify your OTP
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-400">
                    Enter the 6-digit OTP sent to{" "}
                    <span className="font-bold text-cyan-300">
                      {form.email}
                    </span>
                  </p>
                </div>

                <form onSubmit={handleVerifyOTP} className="space-y-5">
                  <div>
                    <label className="mb-3 block text-center text-xs font-black uppercase tracking-wider text-slate-300">
                      Verification Code
                    </label>

                    <input
                      type="text"
                      name="otp"
                      required
                      maxLength={6}
                      inputMode="numeric"
                      placeholder="000000"
                      value={form.otp}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          otp: e.target.value.replace(/\D/g, ""),
                        }))
                      }
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-4 text-center text-3xl font-black tracking-[0.35em] text-white outline-none transition-all placeholder:text-slate-700 hover:border-white/20 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 via-violet-500 to-fuchsia-500 px-5 py-4 text-sm font-black text-white shadow-lg shadow-cyan-600/20 transition-all hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Verifying OTP...
                      </>
                    ) : (
                      <>
                        Verify & Activate Account
                        <FiCheckCircle className="text-lg" />
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs font-medium leading-5 text-slate-500">
                    Didn't receive OTP? Please check spam folder or go back and
                    submit again.
                  </p>
                </form>
              </>
            )}
          </div>

          {/* Help Box */}
          <a
            href="tel:+9100000000"
            className="mt-5 flex w-fit items-center gap-3 rounded-full border border-white/10 bg-white/[0.04] p-1.5 pr-4 text-white shadow-lg shadow-black/20 backdrop-blur-xl transition hover:border-violet-400/30"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-cyan-500">
              <FiPhoneCall className="h-5 w-5" />
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                Need Help?
              </p>
              <p className="text-sm font-black">+9100000000</p>
            </div>
          </a>
        </div>
      </section>

      {/* Right Visual Section */}
      <section className="relative hidden min-h-screen items-center justify-center overflow-hidden lg:flex lg:w-[54%]">
        <img
          src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1400&q=80"
          alt="BoostSite background"
          className="absolute inset-0 h-full w-full scale-105 object-cover opacity-55"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/65 to-slate-950/20" />
        <div className="absolute inset-0 bg-gradient-to-tr from-violet-600/20 via-transparent to-cyan-400/20" />

        <div className="absolute left-20 top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-[100px]" />
        <div className="absolute bottom-24 right-20 h-72 w-72 rounded-full bg-cyan-400/20 blur-[110px]" />

        <div className="relative z-10 mx-10 max-w-xl rounded-[36px] border border-white/10 bg-slate-950/35 p-10 shadow-2xl shadow-black/40 backdrop-blur-2xl">
          <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-500/25">
            <FiShield className="text-3xl text-white" />
          </div>

          <h2 className="text-5xl font-black leading-tight tracking-tight">
            Launch your site.
            <br />
            <span className="bg-gradient-to-r from-violet-300 via-cyan-200 to-pink-300 bg-clip-text text-transparent">
              Build your dream.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-base font-medium leading-8 text-slate-300">
            Create high-performing websites with secure onboarding, business
            profile setup, hosting tools, and smart SEO features.
          </p>

          <div className="mt-9 grid grid-cols-3 gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-2xl font-black text-white">2k+</p>
              <p className="mt-1 text-xs font-bold text-slate-400">
                Active Users
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-2xl font-black text-white">99%</p>
              <p className="mt-1 text-xs font-bold text-slate-400">
                Secure Flow
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-4">
              <p className="text-2xl font-black text-white">24/7</p>
              <p className="mt-1 text-xs font-bold text-slate-400">
                Support
              </p>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-4 border-t border-white/10 pt-6">
            <div className="flex -space-x-3">
              {[35, 48, 64].map((num) => (
                <img
                  key={num}
                  src={`https://i.pravatar.cc/100?img=${num}`}
                  alt="User avatar"
                  className="h-10 w-10 rounded-full border-2 border-slate-950 object-cover"
                />
              ))}

              <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-slate-950 bg-violet-950 text-xs font-black text-violet-300">
                +2k
              </div>
            </div>

            <p className="text-sm font-bold text-slate-400">
              Trusted by modern business owners and developers.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}