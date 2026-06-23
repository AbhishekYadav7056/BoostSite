import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useBusiness } from "../../context/BusinessContext";
import { FiSearch, FiCheck, FiX, FiArrowLeft, FiHelpCircle } from "react-icons/fi";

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
  const [publishState, setPublishState] = useState("idle");

  const domainSlug = useMemo(() => {
    return businessName.toLowerCase().replace(/[^a-z0-9]/g, "");
  }, [businessName]);

  const filtered = useMemo(() => {
    return categories.filter(
      (c) =>
        c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.desc.toLowerCase().includes(search.toLowerCase())
    );
  }, [search]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) navigate("/login");
  }, [navigate]);

  const handlePublish = async () => {
    if (!selected || !businessName.trim()) return;

    setPublishState("publishing");

    try {
      const token = localStorage.getItem("token");
      const fullDomain = `${domainSlug}.boostsite.com`;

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

      localStorage.setItem("onboardingCompleted", "true");

      setBusinessData({
        name: businessName,
        category: selected,
        domain: fullDomain,
      });

      await new Promise((resolve) => setTimeout(resolve, 2200));
      setPublishState("success");

      setTimeout(() => {
        navigate("/dashboard");
      }, 2500);
    } catch (error) {
      console.error("Publish error:", error);
      setPublishState("idle");
      alert(error.response?.data?.message || "Failed to create website. Please try again.");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-[#eaf4ff] via-[#fbf7ff] to-[#fff1f7] font-sans text-slate-950">
      
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -left-28 top-20 w-[430px] h-[430px] rounded-full bg-blue-300/25 blur-3xl" />
        <div className="absolute -right-28 bottom-10 w-[480px] h-[480px] rounded-full bg-pink-300/25 blur-3xl" />
        <div className="absolute top-[-120px] right-[20%] w-[420px] h-[420px] rounded-full bg-purple-300/20 blur-3xl" />

        <div className="absolute left-10 bottom-20 w-72 h-72 rounded-full border border-blue-200/60 bg-white/25 backdrop-blur-md shadow-2xl shadow-blue-200/40" />
        <div className="absolute left-24 bottom-36 w-44 h-44 rounded-full border border-blue-300/30" />
        <div className="absolute left-4 bottom-56 w-16 h-16 rounded-2xl bg-white/80 shadow-xl flex items-center justify-center text-3xl">📍</div>
        <div className="absolute left-24 bottom-16 w-16 h-16 rounded-2xl bg-white/80 shadow-xl flex items-center justify-center text-3xl">📊</div>

        <div className="absolute right-10 bottom-24 flex items-end gap-3 opacity-40">
          <div className="w-10 h-36 bg-blue-400/30 rounded-t-2xl" />
          <div className="w-12 h-52 bg-purple-400/30 rounded-t-2xl" />
          <div className="w-10 h-28 bg-pink-400/30 rounded-t-2xl" />
          <div className="w-14 h-64 bg-blue-500/25 rounded-t-2xl" />
        </div>

        <div className="absolute inset-0 opacity-[0.25] bg-[radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:28px_28px]" />
      </div>

      {/* Publishing */}
      {publishState === "publishing" && (
        <div className="fixed inset-0 z-[100] bg-white/90 backdrop-blur-2xl flex flex-col items-center justify-center">
          <div className="w-24 h-24 rounded-full border-4 border-blue-100 border-t-blue-600 animate-spin mb-8" />
          <h2 className="text-4xl font-black text-slate-950 mb-3">Creating your website...</h2>
          <p className="text-slate-500 font-semibold">Please wait, your business website is going live.</p>
        </div>
      )}

      {/* Success */}
      {publishState === "success" && (
        <div className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-2xl flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] p-10 max-w-lg w-full text-center shadow-2xl shadow-blue-500/20 border border-blue-100">
            <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 flex items-center justify-center text-white text-5xl">
              ✓
            </div>
            <h2 className="text-4xl font-black mb-3">You are Live!</h2>
            <p className="text-slate-500 font-semibold mb-8">Your website has been created successfully.</p>
            <div className="bg-blue-50 text-blue-700 font-black rounded-2xl px-5 py-4 mb-8">
              {domainSlug}.boostsite.com
            </div>
            <button
              onClick={() => navigate("/dashboard")}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white font-black text-lg shadow-xl shadow-blue-500/25"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-[110] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6" onClick={() => setShowHelp(false)}>
          <div className="bg-white rounded-[2rem] shadow-2xl p-8 max-w-md w-full relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowHelp(false)} className="absolute right-6 top-6 text-slate-400">
              <FiX size={22} />
            </button>
            <h3 className="text-2xl font-black mb-3">Need Help?</h3>
            <p className="text-slate-500 font-semibold mb-6">Fill your business name and select category. Then publish your website.</p>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded-2xl font-bold text-blue-700"> Instant website setup</div>
              <div className="p-4 bg-purple-50 rounded-2xl font-bold text-purple-700">💎 Premium business design</div>
              <div className="p-4 bg-pink-50 rounded-2xl font-bold text-pink-700">⚡ Fast deployment</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-6xl h-[88vh] max-h-[900px] bg-white/80 backdrop-blur-3xl border border-white/80 rounded-[42px] overflow-hidden shadow-[0_40px_120px_-30px_rgba(37,99,235,0.28)] flex flex-col">
        
        {/* Header */}
        <div className="px-8 sm:px-12 py-7 flex items-center justify-between border-b border-slate-100/80 bg-white/50">
          <button
            onClick={() => window.history.back()}
            className="w-12 h-12 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-blue-600 hover:scale-105 transition"
          >
            <FiArrowLeft size={20} />
          </button>

          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              Setup Your Profile
            </h1>
            <p className="text-xs sm:text-sm font-black tracking-[0.35em] text-blue-600 mt-2">
              STEP 2 OF 2 • DEPLOYMENT
            </p>
          </div>

          <button
            onClick={() => setShowHelp(true)}
            className="hidden sm:flex items-center gap-2 px-5 py-3 rounded-full bg-white border border-slate-200 text-blue-600 font-black text-xs tracking-widest shadow-sm hover:shadow-md transition"
          >
            <FiHelpCircle />
            GET HELP
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-8 sm:px-12 py-10">
          
          {/* Identity */}
          <section className="mb-12">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-100 to-purple-100 text-blue-600 flex items-center justify-center font-black text-lg">
                01
              </div>
              <h2 className="text-3xl font-black">Identity</h2>
            </div>

            <p className="text-slate-500 font-semibold mb-7">
              Enter your business name. Our AI will curate a premium brand identity for you.
            </p>

            <div className="max-w-4xl rounded-3xl bg-white border border-blue-100 shadow-xl shadow-blue-500/10 overflow-hidden focus-within:border-blue-400 transition">
              <div className="flex items-center gap-4 px-6 py-5">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 flex items-center justify-center text-2xl">
                  🏢
                </div>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Sharma Global Exports"
                  className="w-full bg-transparent outline-none text-xl sm:text-2xl font-black text-slate-800 placeholder:text-slate-400"
                />
              </div>

              {businessName.trim() && (
                <div className="border-t border-slate-100 px-6 py-4 flex items-center justify-between bg-blue-50/40">
                  <p className="text-sm sm:text-base text-slate-600 font-semibold">
                    Your website will be:{" "}
                    <span className="text-blue-600 font-black">
                      {domainSlug}.boostsite.com
                    </span>
                  </p>
                  <div className="w-8 h-8 rounded-full border border-green-300 bg-green-50 text-green-600 flex items-center justify-center">
                    <FiCheck />
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Category */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-8">
              <div>
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600 flex items-center justify-center font-black text-lg">
                    02
                  </div>
                  <h2 className="text-3xl font-black">Category</h2>
                </div>
                <p className="text-slate-500 font-semibold">
                  Choose the category that best describes your business.
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search categories..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-slate-200 outline-none focus:border-blue-400 shadow-sm font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 pb-6">
              {filtered.map((cat) => {
                const active = selected?.id === cat.id;

                return (
                  <div
                    key={cat.id}
                    onClick={() => setSelected(cat)}
                    className={`relative p-6 rounded-3xl border cursor-pointer transition-all duration-300 ${
                      active
                        ? "bg-white border-blue-500 shadow-2xl shadow-blue-500/20 -translate-y-1"
                        : "bg-white/80 border-slate-100 shadow-lg shadow-slate-200/50 hover:-translate-y-1 hover:shadow-xl hover:border-blue-200"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${
                        active ? "bg-blue-50" : "bg-slate-50"
                      }`}>
                        {cat.emoji}
                      </div>

                      <div className="flex-1">
                        <h3 className="font-black text-slate-950 mb-2 leading-tight">
                          {cat.title}
                        </h3>
                        <p className="text-sm text-slate-500 font-semibold leading-relaxed">
                          {cat.desc}
                        </p>
                      </div>
                    </div>

                    <div className={`absolute top-6 right-6 w-8 h-8 rounded-full border flex items-center justify-center transition ${
                      active
                        ? "bg-blue-600 border-blue-600 text-white"
                        : "bg-white border-slate-200 text-transparent"
                    }`}>
                      <FiCheck size={16} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-8 sm:px-12 py-7 border-t border-slate-100 bg-white/70 backdrop-blur-xl">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            
            <div className="w-full sm:w-auto">
              <div className="flex items-center gap-4 mb-2">
                <p className="text-xs font-black tracking-[0.25em] text-slate-500">
                  CURRENT PROGRESS
                </p>
                <span className="text-blue-600 font-black text-sm">
                  {businessName.trim() && selected ? "100%" : businessName.trim() || selected ? "66%" : "25%"}
                </span>
              </div>

              <div className="w-full sm:w-72 h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 transition-all duration-500 ${
                    businessName.trim() && selected
                      ? "w-full"
                      : businessName.trim() || selected
                      ? "w-2/3"
                      : "w-1/4"
                  }`}
                />
              </div>
            </div>

            <p className="hidden lg:block text-slate-500 font-bold">
              Ready to deploy to the Edge Network?
            </p>

            <button
              disabled={!selected || !businessName.trim()}
              onClick={handlePublish}
              className={`w-full sm:w-auto px-10 py-4 rounded-2xl font-black text-lg transition-all duration-300 flex items-center justify-center gap-3 ${
                !selected || !businessName.trim()
                  ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 text-white shadow-2xl shadow-blue-500/25 hover:shadow-purple-500/40 hover:-translate-y-1"
              }`}
            >
              {" "}
              {!businessName.trim() && !selected
                ? "Pending Details"
                : !businessName.trim()
                ? "Enter Name"
                : !selected
                ? "Select Category"
                : "Publish & Deploy"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}