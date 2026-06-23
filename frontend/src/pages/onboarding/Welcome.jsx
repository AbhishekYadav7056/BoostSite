import React from "react";
import { useNavigate } from "react-router-dom";
import { FiLayout, FiCompass, FiZap, FiArrowRight } from "react-icons/fi";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden font-sans bg-slate-950 text-white selection:bg-violet-500/30 px-6">
      
      {/* Glow Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[140px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse pointer-events-none delay-700" />

      {/* Cinematic Background Image Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80"
          alt="Welcome to BoostSite"
          className="w-full h-full object-cover opacity-30 scale-105 transform hover:scale-100 transition-transform duration-[15000ms] ease-out" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
      </div>

      {/* Central Glassmorphic Card Container */}
      <div className="relative z-10 w-full max-w-2xl bg-slate-900/50 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-8 md:p-12 text-center shadow-2xl">
        
        {/* Floating Animated Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-bold mb-8 uppercase tracking-widest animate-bounce">
          <span className="flex h-2 w-2 rounded-full bg-violet-500 relative">
            <span className="absolute inset-0 rounded-full bg-violet-500 animate-ping opacity-45"></span>
          </span>
          Setup Account Initiated
        </div>

        {/* Header Title */}
        <h1 className="text-4xl md:text-5xl font-black mb-4 text-white tracking-tighter leading-none">
          Welcome to <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-300 to-rose-400">BoostSite Prime</span>
        </h1>

        {/* Subtitle */}
        <p className="text-slate-300 mb-8 text-sm md:text-base font-medium max-w-md mx-auto leading-relaxed">
          Your secure verified space is ready. You are just seconds away from deploying your premium website and taking your business online.
        </p>

        {/* Three visual key benefit pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
              <FiLayout className="text-lg" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-0.5">Premium UI</h3>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">Beautiful glass templates.</p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <FiCompass className="text-lg" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-0.5">AI SEO</h3>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">High ranking optimization.</p>
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <FiZap className="text-lg" />
            </div>
            <div>
              <h3 className="text-xs font-black text-white uppercase tracking-wider mb-0.5">300ms Live</h3>
              <p className="text-[10px] text-slate-500 leading-normal font-medium">Deploy updates instantly.</p>
            </div>
          </div>
        </div>

        {/* Social Validation Network */}
        <div className="flex items-center justify-center gap-4.5 mb-10 pb-8 border-b border-slate-850/80">
          <div className="flex -space-x-3">
            {[45, 52, 61].map((imgId, i) => (
              <img key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 shadow-sm" src={`https://i.pravatar.cc/100?img=${imgId}`} alt="Elite Entrepreneur" />
            ))}
            <div className="w-10 h-10 rounded-full border-2 border-slate-900 bg-violet-950/80 flex items-center justify-center text-[10px] font-black text-violet-400 shadow-sm">+5k</div>
          </div>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Join the professional elite</span>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate("/setup")}
          className="group w-full sm:w-auto min-w-[240px] flex justify-center items-center mx-auto py-4 px-8 border border-transparent text-sm font-black rounded-2xl text-white bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 transition-all duration-300 shadow-lg shadow-violet-600/20 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer"
        >
          Create Business Profile
          <FiArrowRight className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </button>       

      </div>
    </div>
  );
}
