import React from "react";
import { useNavigate } from "react-router-dom";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen w-full flex flex-col justify-end overflow-hidden font-sans bg-[#FFFCF5] selection:bg-sky-500/30">
      
      {/* 1. Background Image with beautiful blending */}
      <div className="absolute inset-0 z-0 bg-[#FFFCF5]">
        
        {/* Subtle glow behind the image for that premium touch */}
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-sky-300/40 rounded-full mix-blend-multiply blur-[128px]"></div>
        
        <img
          src="https://images.unsplash.com/photo-1585060544812-6b45742d762f?auto=format&fit=crop&w=1200&q=80"
          alt="Welcome to GoTech"
          className="w-full h-[75%] object-cover object-top scale-105 transform hover:scale-100 transition-transform duration-[15000ms] ease-out" 
        />
        
        {/* Magic Gradient to blend the image seamlessly into the glass card */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#FFFCF5]/50 to-[#FFFCF5]"></div>
      </div>

      {/* 2. Premium Glassmorphic Bottom Card */}
      <div className="relative z-10 w-full bg-white/60 backdrop-blur-3xl border-t border-white/80 rounded-t-[40px] px-6 py-10 sm:py-14 sm:px-12 text-center shadow-[0_-20px_60px_rgba(245,158,11,0.15)]">
        
        {/* Floating Accent Badge on top of the card */}
        <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-white px-6 py-2 rounded-full shadow-lg border border-sky-100 flex items-center gap-2 animate-bounce">
          <span className="text-xl"></span>
          <span className="text-sm font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-orange-500">
            Let's Get Started
          </span>
        </div>

        {/* Small Drag handle line */}
        <div className="w-16 h-1.5 bg-gray-300/80 rounded-full mx-auto mb-8 mt-2"></div>

        <h1 className="text-4xl md:text-5xl font-extrabold mb-4 text-gray-900 tracking-tight leading-tight">
          Welcome to <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-orange-500 text-5xl md:text-6xl">GoTech!</span>
        </h1>

        <p className="text-gray-600 mb-8 text-lg font-medium max-w-lg mx-auto leading-relaxed">
          You're just a few steps away from taking your business online. Let's create something amazing together.
        </p>

        {/* Social Proof / Trusted Users section */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <div className="flex -space-x-3">
            <img className="w-10 h-10 rounded-full border-2 border-white shadow-sm" src="https://i.pravatar.cc/100?img=1" alt="User" />
            <img className="w-10 h-10 rounded-full border-2 border-white shadow-sm" src="https://i.pravatar.cc/100?img=2" alt="User" />
            <img className="w-10 h-10 rounded-full border-2 border-white shadow-sm" src="https://i.pravatar.cc/100?img=3" alt="User" />
            <div className="w-10 h-10 rounded-full border-2 border-white bg-orange-100 flex items-center justify-center text-xs font-bold text-orange-600 shadow-sm">+5k</div>
          </div>
          <span className="text-sm font-semibold text-gray-500">Businesses joined recently</span>
        </div>

        {/* Animated Action Button with Arrow */}
        <button
          onClick={() => navigate("/setup")}
          className="group w-full sm:w-auto min-w-[300px] flex justify-center items-center mx-auto py-4 px-8 border border-transparent text-lg font-bold rounded-2xl text-white bg-gradient-to-r from-sky-500 to-orange-500 hover:from-sky-600 hover:to-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-all duration-300 shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transform hover:-translate-y-1"
        >
          Set up my website
          <svg className="ml-3 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path>
          </svg>
        </button>       
      </div>
    </div>
  );
}
