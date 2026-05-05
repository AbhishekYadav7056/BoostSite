import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useBusiness } from "../../context/BusinessContext";

const categories = [
  {
    id: "manufacturing",
    title: "Manufacturers & equipment business",
    desc: "E.g. Chemicals, Hardware, Industrial equipment manufacturers, etc.",
    emoji: "🏭",
  },
  {
    id: "retail",
    title: "Retail & e-commerce business",
    desc: "E.g. Kirana Stores, General Stationary, Clothing stores, Boutiques, and others",
    emoji: "🛍️",
  },
  {
    id: "medical",
    title: "Doctors & health specialists",
    desc: "E.g. Dentists, Gynecologists, ENT and others from health sector",
    emoji: "🩺",
  },
  {
    id: "clinics",
    title: "Clinics and hospitals",
    desc: "E.g. Multi or Super speciality hospitals and others",
    emoji: "🏥",
  },
  {
    id: "education",
    title: "Education and e-coaching institutes",
    desc: "E.g. Schools, Colleges, Coaching Institutes, Tuition classes, etc.",
    emoji: "📚",
  },
  {
    id: "restaurants",
    title: "Restaurants, cafes and eateries",
    desc: "E.g. Family Restaurants, Tiffins/Breakfast centers, Cafes, etc.",
    emoji: "🍽️",
  },
];

export default function Setup() {
  const navigate = useNavigate();
  const { businessData, setBusinessData } = useBusiness();

  const [businessName, setBusinessName] = useState(businessData.name || "");
  const [selected, setSelected] = useState(businessData.category || null);
  const [search, setSearch] = useState("");
  const [showHelp, setShowHelp] = useState(false);
  const [publishState, setPublishState] = useState("idle"); // idle | publishing | success

  // Generate clean URL slug from business name
  const domainSlug = useMemo(() => {
    return businessName.toLowerCase().replace(/[^a-z0-9]/g, "");
  }, [businessName]);

  // Filter categories based on search
  const filtered = useMemo(() => {
    return categories.filter(
      (c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.desc.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  // Redirect to login if no token
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  const handlePublish = async () => {
    if (!selected || !businessName.trim()) return;

    setPublishState("publishing");

    try {
      const token = localStorage.getItem("token");
      const fullDomain = `${domainSlug}.gotech.com`;

      await axios.put(
        "http://localhost:5000/api/users/complete-onboarding",
        {
          businessName,
          category: selected.id,
          domain: fullDomain,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Successfully onboarded, update localStorage
      localStorage.setItem("onboardingCompleted", "true");

      setBusinessData({
        name: businessName,
        category: selected,
        domain: fullDomain,
      });

      // Simulate build delay for better UX
      await new Promise((resolve) => setTimeout(resolve, 2500));
      setPublishState("success");
      
      // Automatically navigate to dashboard after a short delay
      setTimeout(() => {
        navigate("/dashboard");
      }, 3000);
      
    } catch (error) {
      console.error("Publish error:", error);
      setPublishState("idle");
      alert(error.response?.data?.message || "Failed to create website. Please try again.");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#FFFCF5] flex justify-center items-center p-4 sm:p-8 font-sans selection:bg-sky-500/30">
      
      {/* Animated Background Blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-br from-sky-300/50 to-sky-400/30 blur-[120px] animate-[pulse_6s_ease-in-out_infinite]"></div>
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[80%] rounded-full bg-gradient-to-bl from-orange-300/40 to-rose-300/20 blur-[150px] animate-[pulse_8s_ease-in-out_infinite]"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[50%] h-[40%] rounded-full bg-gradient-to-t from-sky-200/30 to-transparent blur-[100px] animate-[pulse_5s_ease-in-out_infinite]"></div>
      </div>

      {/* =========== PUBLISHING LOADER =========== */}
      {publishState === "publishing" && (
        <div className="fixed inset-0 z-50 bg-[#FFFCF5]/95 backdrop-blur-xl flex flex-col items-center justify-center">
          {/* Spinning rings */}
          <div className="relative w-28 h-28 mb-8">
            <div className="absolute inset-0 rounded-full border-4 border-sky-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-sky-500 animate-spin"></div>
            <div className="absolute inset-3 rounded-full border-4 border-transparent border-t-orange-400 animate-[spin_0.8s_linear_infinite_reverse]"></div>
            <div className="absolute inset-0 flex items-center justify-center text-3xl"></div>
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Building your website...</h2>
          <p className="text-gray-500 text-base">Sit tight, this only takes a few seconds!</p>
          {/* Animated dots */}
          <div className="flex gap-2 mt-6">
            <div className="w-2 h-2 rounded-full bg-sky-500 animate-[bounce_1s_infinite_0ms]"></div>
            <div className="w-2 h-2 rounded-full bg-sky-400 animate-[bounce_1s_infinite_150ms]"></div>
            <div className="w-2 h-2 rounded-full bg-sky-300 animate-[bounce_1s_infinite_300ms]"></div>
          </div>
        </div>
      )}

      {/* =========== SUCCESS SCREEN =========== */}
      {publishState === "success" && (
        <div className="fixed inset-0 z-50 bg-[#FFFCF5]/95 backdrop-blur-xl flex items-center justify-center p-6">
          <div className="bg-white border border-rose-100 p-10 rounded-[40px] shadow-[0_30px_80px_-10px_rgba(16,185,129,0.2)] max-w-lg w-full text-center">
            {/* Animated checkmark */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-rose-400 to-teal-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-rose-300/40">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 className="text-4xl font-extrabold text-gray-900 mb-2">You're Live! </h2>
            <p className="text-gray-500 mb-6 text-base">Your website is ready at:</p>

            {/* Domain pill */}
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-lg mb-8">
              🌐 {domainSlug}.gotech.com
            </div>

            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-orange-500 text-white font-extrabold text-lg shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_40px_rgba(245,158,11,0.6)] hover:-translate-y-0.5 transition-all duration-300"
            >
              Go to Dashboard →
            </button>
          </div>
        </div>
      )}

      {/* =========== HELP MODAL =========== */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-6" onClick={() => setShowHelp(false)}>
          <div className="bg-white rounded-[32px] shadow-2xl max-w-md w-full p-8" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-orange-500 flex items-center justify-center text-white text-xl">❓</div>
              <div>
                <h3 className="text-xl font-extrabold text-gray-900">Need Help?</h3>
                <p className="text-sm text-gray-500">We're here for you 24/7</p>
              </div>
            </div>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-100">
                <span className="text-2xl">📝</span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">Enter your business name</p>
                  <p className="text-gray-500 text-xs mt-1">Your business name will become your website URL automatically.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-100">
                <span className="text-2xl">🏷️</span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">Select your business category</p>
                  <p className="text-gray-500 text-xs mt-1">Choose the category that best matches your business type.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-100">
                <span className="text-2xl"></span>
                <div>
                  <p className="font-bold text-gray-800 text-sm">Click "Create My Website"</p>
                  <p className="text-gray-500 text-xs mt-1">We'll generate your website and you'll be live in seconds!</p>
                </div>
              </div>
            </div>
            {/* Call us */}
            <a href="tel:+18001234567" className="flex items-center gap-4 p-4 rounded-2xl bg-gradient-to-r from-green-50 to-rose-50 border border-green-200 hover:border-green-400 transition-all group">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-green-400 to-rose-500 flex items-center justify-center text-white text-xl group-hover:scale-110 transition-transform">📞</div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Call Us Directly</p>
                <p className="text-base font-extrabold text-gray-900">+1 (800) 123-4567</p>
              </div>
            </a>
            <button onClick={() => setShowHelp(false)} className="mt-4 w-full py-3 rounded-2xl border-2 border-gray-200 text-gray-600 font-bold hover:bg-gray-50 transition-colors">
              Close
            </button>
          </div>
        </div>
      )}

      {/* =========== MAIN CARD =========== */}
      <div className="w-full max-w-3xl bg-white/80 backdrop-blur-2xl border border-white/80 shadow-[0_20px_60px_-15px_rgba(245,158,11,0.25)] rounded-[40px] flex flex-col h-[90vh] max-h-[850px] relative z-10 overflow-hidden text-gray-900">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 sm:px-10 border-b border-gray-100 bg-white/60">
          <button
            onClick={() => window.history.back()}
            className="w-12 h-12 rounded-full bg-white border border-gray-200 flex items-center justify-center text-lg font-bold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
          >
            ←
          </button>
          <h1 className="font-extrabold text-xl text-gray-900">Setup Your Profile</h1>
          <button
            onClick={() => setShowHelp(true)}
            className="text-sm font-bold text-sky-600 border border-sky-300 bg-sky-50 px-5 py-2 rounded-full hover:bg-sky-100 hover:border-sky-400 transition-all"
          >
            HELP
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-10 flex-1 overflow-y-auto">

          {/* Business Name */}
          <div className="mb-10">
            <h2 className="text-2xl font-extrabold mb-1 text-gray-900">What's your business name?</h2>
            <p className="text-gray-500 text-sm mb-4">This will be used to create your unique website URL.</p>
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. Sharma Kirana Store"
              className="w-full py-4 px-6 bg-white border-2 border-gray-200 rounded-2xl text-xl font-bold text-gray-900 placeholder-gray-300 focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10 focus:outline-none transition-all duration-300 shadow-sm"
            />
            {businessName.trim() && (
              <div className="mt-3 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold text-sm">
                🌐 https://{domainSlug}.gotech.com
              </div>
            )}
          </div>

          {/* Category Search */}
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold mb-1 text-gray-900">Select your business category</h2>
            <p className="text-gray-500 text-sm mb-4">Choose the one that best describes your business.</p>
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                className="w-full py-3.5 pl-12 pr-5 bg-white border-2 border-gray-200 rounded-2xl text-gray-900 placeholder-gray-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10 focus:outline-none transition-all duration-300 shadow-sm"
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Category Cards - KEY PROP FIXED */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filtered.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSelected(cat)}
                className={`p-5 rounded-2xl border-2 cursor-pointer transition-all duration-200 group ${
                  selected?.id === cat.id
                    ? "border-sky-500 bg-gradient-to-br from-sky-50 to-orange-50 shadow-md shadow-sky-100"
                    : "border-gray-100 bg-white hover:border-sky-300 hover:shadow-sm"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{cat.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className={`font-bold text-base leading-tight ${selected?.id === cat.id ? "text-sky-700" : "text-gray-800"}`}>{cat.title}</div>
                    <div className="text-xs text-gray-500 mt-1.5 leading-relaxed">{cat.desc}</div>
                  </div>
                  {selected?.id === cat.id && (
                    <div className="w-6 h-6 rounded-full bg-sky-500 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-2 text-center py-10 text-gray-400">
                <span className="text-4xl mb-3 block">🔍</span>
                No categories found for "{search}"
              </div>
            )}
          </div>
        </div>

        {/* Footer - Publish Button */}
        <div className="p-6 sm:px-10 border-t border-gray-100 bg-white/60">
          {/* Progress indicator */}
          <div className="flex items-center gap-2 mb-4">
            <div className={`w-3 h-3 rounded-full transition-colors ${businessName.trim() ? "bg-rose-500" : "bg-gray-200"}`}></div>
            <span className="text-xs text-gray-400 font-medium">Business name</span>
            <div className="flex-1 h-px bg-gray-200 mx-2"></div>
            <div className={`w-3 h-3 rounded-full transition-colors ${selected ? "bg-rose-500" : "bg-gray-200"}`}></div>
            <span className="text-xs text-gray-400 font-medium">Category</span>
          </div>
          <button
            disabled={!selected || !businessName.trim()}
            onClick={handlePublish}
            className="w-full py-4 rounded-2xl font-extrabold text-lg bg-gradient-to-r from-sky-500 to-orange-500 text-white shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none"
          >
            {!businessName.trim() && !selected
              ? "Fill in details above to continue"
              : !businessName.trim()
              ? "Enter a business name first"
              : !selected
              ? "Select a category first"
              : "Create My Website"}
          </button>
        </div>
      </div>
    </div>
  );
}