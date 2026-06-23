import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiHome, FiArrowLeft } from 'react-icons/fi';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 selection:bg-blue-600 selection:text-white relative overflow-hidden">
      
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/40 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-100/30 blur-[100px]"></div>
      </div>

      <div className="bg-white max-w-2xl w-full rounded-[2.5rem] shadow-2xl border border-slate-100 p-12 text-center relative z-10 flex flex-col items-center">
        
        {/* Animated 404 Text */}
        <h1 className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-6 drop-shadow-sm tracking-tighter">
          404
        </h1>
        
        <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mb-8"></div>

        <h2 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">
          Oops! Page Not Found
        </h2>
        
        <p className="text-lg text-slate-500 mb-10 max-w-md mx-auto leading-relaxed font-medium">
          The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl transition-all duration-300"
          >
            <FiArrowLeft className="text-xl" /> Go Back
          </button>
          
          <button 
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-2xl shadow-lg shadow-blue-500/30 transition-all duration-300 hover:-translate-y-1"
          >
            <FiHome className="text-xl" /> Back to Home
          </button>
        </div>

      </div>
    </div>
  );
};

export default NotFound;
