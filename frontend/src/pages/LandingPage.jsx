import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiCheck, FiArrowRight, FiMenu, FiX, FiGlobe, FiCpu, FiTrendingUp, FiZap, FiShield, FiUsers, FiStar } from 'react-icons/fi';

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden selection:bg-violet-500/30 relative">

      {/* Decorative Radial Backdrop Glows */}
      <div className="absolute top-[-10%] left-[-15%] w-[800px] h-[800px] bg-violet-600/10 rounded-full blur-[160px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-15%] w-[700px] h-[700px] bg-cyan-500/10 rounded-full blur-[150px] animate-pulse pointer-events-none delay-700" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] bg-rose-500/5 rounded-full blur-[180px] pointer-events-none" />

      {/* ─── NAVBAR ─── */}
      <nav className={`fixed w-full z-50 transition-all duration-500 ${scrolled ? 'bg-slate-950/80 backdrop-blur-xl shadow-2xl border-b border-slate-900/60 py-3' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3.5 group cursor-pointer">
              <div className="w-11 h-11 bg-gradient-to-br from-violet-500 via-cyan-400 to-rose-500 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-violet-500/20 group-hover:scale-105 transition-transform duration-300">G</div>
              <span className="text-2xl font-black text-white tracking-tighter group-hover:text-violet-400 transition-colors">BoostSite <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Prime</span></span>
            </div>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center space-x-1 bg-slate-900/50 p-1 rounded-2xl border border-slate-800/40 backdrop-blur-md shadow-inner">
              <a href="#features" className="px-5 py-2 text-sm font-bold text-slate-400 hover:text-white rounded-xl transition-all hover:bg-slate-850">Features</a>
              <a href="#how-it-works" className="px-5 py-2 text-sm font-bold text-slate-400 hover:text-white rounded-xl transition-all hover:bg-slate-850">How it works</a>
              <a href="#pricing" className="px-5 py-2 text-sm font-bold text-slate-400 hover:text-white rounded-xl transition-all hover:bg-slate-850">Pricing</a>
            </div>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center space-x-6">
              <Link to="/login" className="text-sm font-bold text-slate-300 hover:text-white transition-colors px-2">Log In</Link>
              <Link to="/signup" className="relative group overflow-hidden bg-gradient-to-r from-violet-600 to-cyan-500 text-white px-8 py-3.5 rounded-2xl text-sm font-black transition-all hover:shadow-[0_12px_25px_rgba(139,92,246,0.3)] active:scale-95">
                <span className="relative z-10 flex items-center gap-2">Get Started Free <FiArrowRight className="group-hover:translate-x-1 transition-transform" /></span>
                <div className="absolute inset-0 bg-gradient-to-r from-violet-500 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              </Link>
            </div>

            {/* Mobile Hamburger */}
            <button className="md:hidden w-10 h-10 flex items-center justify-center bg-slate-900 rounded-xl shadow-sm border border-slate-800" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </nav>

      {/* ─── MOBILE MENU ─── */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-slate-950/98 backdrop-blur-2xl pt-24 px-6 md:hidden animate-in fade-in duration-300">
          <div className="flex flex-col gap-6 text-center">
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-black text-white hover:text-violet-400 transition-colors">Features</a>
            <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-black text-white hover:text-violet-400 transition-colors">How it works</a>
            <a href="#pricing" onClick={() => setMobileMenuOpen(false)} className="text-2xl font-black text-white hover:text-violet-400 transition-colors">Pricing</a>
            <hr className="border-slate-800 my-4" />
            <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-xl font-bold text-slate-400 hover:text-white">Log In</Link>
            <Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="bg-gradient-to-r from-violet-600 to-cyan-500 text-white py-5 rounded-2xl text-xl font-black shadow-xl shadow-violet-600/20 active:scale-95 transition-transform">
              Get Started Free
            </Link>
          </div>
        </div>
      )}

      {/* ─── HERO ─── */}
      <div className="relative pt-36 pb-24 lg:pt-48 lg:pb-36 px-6 overflow-hidden z-10">
        <div className="max-w-6xl mx-auto text-center relative">
          
          {/* Enhanced Badge */}
          <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-slate-900/60 border border-slate-800/80 text-violet-400 font-black text-[10px] uppercase tracking-[0.2em] mb-8 shadow-md">
             <span className="flex h-2 w-2 rounded-full bg-violet-400 relative">
               <span className="absolute inset-0 rounded-full bg-violet-400 animate-ping opacity-45"></span>
             </span>
             Revolutionizing Online Business Presence
          </div>

          <h1 className="text-5xl md:text-[5rem] lg:text-[7rem] font-black text-white tracking-tighter mb-8 leading-[0.9]">
            Build your empire<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-cyan-300 to-rose-400 drop-shadow-md"> in minutes.</span>
          </h1>

          <p className="text-base md:text-xl text-slate-300 mb-12 max-w-2xl mx-auto leading-relaxed font-semibold">
            Deploy dynamic SEO-optimized websites instantly with the ultimate no-code platform. Secure, robust, and lightning-fast.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-5">
            <Link to="/signup" className="w-full sm:w-auto bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white px-10 py-4.5 rounded-[2rem] font-black text-lg transition-all shadow-lg shadow-violet-600/20 hover:-translate-y-1.5 active:scale-95 flex items-center justify-center gap-2.5 cursor-pointer">
              Get Started Now <FiArrowRight className="text-xl" />
            </Link>
            <a href="#pricing" className="w-full sm:w-auto bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 text-white border border-slate-800 px-10 py-4.5 rounded-[2rem] font-black text-lg transition-all shadow-sm flex items-center justify-center gap-2 group cursor-pointer">
              View Pricing <FiZap className="group-hover:text-rose-400 transition-colors" />
            </a>
          </div>

          {/* Social Proof */}
          <div className="mt-16 flex flex-col items-center">
             <div className="flex -space-x-3.5 mb-4">
               {[11, 22, 33, 44, 55, 66].map(i => (
                 <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-950 shadow-xl overflow-hidden bg-slate-900">
                    <img className="w-full h-full object-cover" src={`https://i.pravatar.cc/100?img=${i}`} alt="Active User" />
                 </div>
               ))}
               <div className="w-10 h-10 rounded-full border-2 border-slate-950 bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-white text-[10px] font-black shadow-lg">+2K</div>
             </div>
             <p className="text-xs font-bold text-slate-400">Join over <span className="text-violet-400 font-black underline decoration-2 underline-offset-4">2,400+ entrepreneurs</span> scaling with BoostSite Prime</p>
          </div>
        </div>
      </div>

      {/* ─── FEATURES ─── */}
      <div id="features" className="py-28 bg-slate-950 relative overflow-hidden z-10 border-t border-slate-900">
        <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-violet-400 bg-violet-500/10 px-4.5 py-2 rounded-full border border-violet-500/20 shadow-sm">Capabilities</span>
            <h2 className="text-4xl md:text-5xl font-black text-white mt-8 mb-5 tracking-tight">Future-Proof Features</h2>
            <p className="text-slate-400 text-base max-w-xl mx-auto font-medium">We provide the technical armor. You dominate the marketplace.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <FiCpu />, title: 'AI SEO Engine', desc: 'Watch your rankings climb with real-time semantic optimizations and smart meta-tagging.', bg: 'from-violet-500 to-violet-600' },
              { icon: <FiGlobe />, title: 'Premium UI Library', desc: 'Deploy stunning interfaces with sleek glassmorphism and modern motion design that wows visitors.', bg: 'from-cyan-500 to-blue-500' },
              { icon: <FiTrendingUp />, title: 'Instant Live Updates', desc: 'Modify your content and see it live everywhere in 300ms. Speed is your competitive advantage.', bg: 'from-rose-500 to-rose-600' },
              { icon: <FiZap />, title: 'Edge Performance Delivery', desc: 'Blazing fast load times via global edge CDNs. Never lose a lead due to latency.', bg: 'from-violet-500 to-cyan-500' },
              { icon: <FiShield />, title: 'Ironclad Security Systems', desc: 'Bank-grade SSL encryption and DDoS protection. Sleep soundly knowing your data is safe.', bg: 'from-emerald-500 to-green-600' },
              { icon: <FiUsers />, title: 'Lead Magnet Channels', desc: 'Integrated CRMs and high-converting contact forms that seamlessly capture pipeline leads.', bg: 'from-rose-500 to-orange-500' },
            ].map(({ icon, title, desc, bg }, i) => (
                <div key={i} className="group bg-slate-900/40 hover:bg-slate-900 border border-slate-800/80 p-8 rounded-[2rem] shadow-lg transition-all duration-500 hover:-translate-y-2 flex flex-col items-center text-center">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${bg} flex items-center justify-center text-white text-2xl mb-6 shadow-lg group-hover:scale-105 transition-transform duration-300`}>{icon}</div>
                  <h3 className="text-xl font-black text-white mb-3">{title}</h3>
                  <p className="text-slate-400 leading-relaxed font-semibold text-xs">{desc}</p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* ─── HOW IT WORKS ─── */}
      <div id="how-it-works" className="py-24 bg-slate-900/20 relative z-10 border-t border-slate-900/60">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400 bg-cyan-500/10 px-4.5 py-2 rounded-full border border-cyan-500/20 shadow-sm">Simple Process</span>
            <h2 className="text-4xl font-black text-white mt-8 mb-4 tracking-tight">Deploy in Three Steps</h2>
            <p className="text-slate-400 text-xs uppercase tracking-wider font-bold">From idea to live production launch instantly.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              { num: '01', title: 'Register Account', desc: 'Create your secure account instantly and verify your credentials using our secure login system.' },
              { num: '02', title: 'Onboard & Plan', desc: 'Complete your onboarding details, choose your premium package, and upload your payment receipt.' },
              { num: '03', title: 'Launch Website', desc: 'Once approved, your website goes live on a customized subdomain automatically. Start marketing!' }
            ].map(({ num, title, desc }, i) => (
              <div key={i} className="relative p-8 rounded-2xl bg-slate-900/40 border border-slate-800/80 text-left">
                <span className="absolute top-6 right-8 text-5xl font-black text-slate-800/60 font-mono leading-none">{num}</span>
                <h3 className="text-lg font-black text-white mb-3 mt-6">{title}</h3>
                <p className="text-slate-400 leading-relaxed text-xs font-semibold">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── PRICING ─── */}
      <div id="pricing" className="py-28 bg-slate-950 relative border-t border-slate-900 z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-rose-400 bg-rose-500/10 px-4.5 py-2 rounded-full border border-rose-500/20">Investment</span>
            <h2 className="text-4xl md:text-5xl font-black text-white mt-8 mb-5 tracking-tight">Simple, Transparent Pricing</h2>
            <p className="text-slate-400 text-base font-semibold">Empower your venture with the right structural plan.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-center max-w-6xl mx-auto">
            {/* Standard */}
            <div className="bg-slate-900/30 border border-slate-850 p-10 rounded-[2.5rem] shadow-sm hover:border-slate-800 transition-all duration-500 group text-left">
              <h3 className="text-xl font-black text-white mb-1">Standard</h3>
              <p className="text-slate-400 mb-8 text-xs font-bold uppercase tracking-wider">Perfect for startups</p>
              <div className="mb-8">
                <span className="text-5xl font-black text-white">₹999</span>
                <span className="text-slate-500 font-bold text-base">/mo</span>
              </div>
              <ul className="space-y-4 mb-10">
                {['Dynamic Website', 'Basic SEO AI Engine', 'Standard Edge Hosting', '24/7 Helpline Support'].map(f => (
                  <li key={f} className="flex items-center text-slate-300 gap-3 font-bold text-xs">
                    <div className="w-5 h-5 rounded-full bg-violet-500/10 flex items-center justify-center flex-shrink-0 text-violet-400"><FiCheck size={11} strokeWidth={4} /></div>{f}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="block w-full py-4 bg-slate-800 group-hover:bg-violet-600 text-white font-black text-xs text-center rounded-xl transition-all duration-300 uppercase tracking-widest cursor-pointer shadow-sm">
                Start Building
              </Link>
            </div>

            {/* Pro - Featured */}
            <div className="relative bg-slate-900/60 p-10 rounded-[2.5rem] border-2 border-violet-500 shadow-2xl z-10 overflow-hidden group text-left">
               <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
               
              <div className="absolute top-5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-rose-500 to-orange-500 text-white px-5 py-1.5 text-[9px] font-black rounded-full uppercase tracking-[0.2em] shadow-md">Best Value</div>
              
              <h3 className="text-xl font-black text-white mb-1 mt-4 tracking-tight">Professional</h3>
              <p className="text-slate-400 mb-8 text-xs font-bold uppercase tracking-wider">Scaling entrepreneurs</p>
              <div className="mb-8 text-white">
                <span className="text-6xl font-black">₹2499</span>
                <span className="text-slate-400 font-bold text-base">/mo</span>
              </div>
              <ul className="space-y-4 mb-10">
                {['Everything in Standard', 'Custom Global Subdomain', 'Advanced AI SEO Engine', 'Priority Edge Deployment', 'Unlimited Updates'].map(f => (
                  <li key={f} className="flex items-center text-slate-200 gap-3 font-bold text-xs">
                    <div className="w-5 h-5 rounded-full bg-violet-500/20 flex items-center justify-center flex-shrink-0 text-violet-400"><FiCheck size={11} strokeWidth={4} /></div>{f}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="block w-full py-4 bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-black text-xs text-center rounded-xl transition-all duration-300 shadow-md uppercase tracking-widest active:scale-95 cursor-pointer">
                Join Now
              </Link>
            </div>

            {/* Advance */}
            <div className="bg-slate-900/30 border border-slate-850 p-10 rounded-[2.5rem] shadow-sm hover:border-slate-800 transition-all duration-500 group text-left">
              <h3 className="text-xl font-black text-white mb-1">Enterprise</h3>
              <p className="text-slate-400 mb-8 text-xs font-bold uppercase tracking-wider">High performance</p>
              <div className="mb-8">
                <span className="text-5xl font-black text-white">₹7999</span>
                <span className="text-slate-500 font-bold text-base">/mo</span>
              </div>
              <ul className="space-y-4 mb-10">
                {['Everything in Pro', 'Unlimited Custom Pages', 'Global Multi-Region Edge', 'Dedicated Account Manager', 'API Access Controls'].map(f => (
                  <li key={f} className="flex items-center text-slate-300 gap-3 font-bold text-xs">
                    <div className="w-5 h-5 rounded-full bg-rose-500/10 flex items-center justify-center flex-shrink-0 text-rose-400"><FiCheck size={11} strokeWidth={4} /></div>{f}
                  </li>
                ))}
              </ul>
              <Link to="/signup" className="block w-full py-4 bg-slate-800 group-hover:bg-violet-600 text-white font-black text-xs text-center rounded-xl transition-all duration-300 uppercase tracking-widest cursor-pointer shadow-sm">
                Contact Sales
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ─── CTA BANNER ─── */}
      <div className="py-24 px-6 relative overflow-hidden bg-slate-950 border-t border-slate-900 z-10">
        <div className="max-w-7xl mx-auto">
           <div className="relative z-10 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-[3rem] p-12 md:p-20 text-center overflow-hidden shadow-2xl group">
             {/* Glowing mesh overlay inside banner */}
             <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-violet-600/10 rounded-full blur-[100px] animate-pulse pointer-events-none" />
             <div className="absolute bottom-[-20%] right-[-10%] w-[400px] h-[400px] bg-cyan-400/10 rounded-full blur-[100px] animate-pulse pointer-events-none delay-700" />
             
             <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tighter relative z-10">Stop dreaming. Start building.</h2>
             <p className="text-slate-300 text-base md:text-lg mb-10 max-w-xl mx-auto font-medium relative z-10 opacity-90">Join thousands of businesses who automated their engineering block and scaled with BoostSite.</p>
             <Link to="/signup" className="inline-flex items-center gap-3 bg-white text-slate-950 hover:bg-slate-100 px-12 py-4 rounded-[2rem] font-black text-base transition-all shadow-xl hover:-translate-y-1 active:scale-95 relative z-10 cursor-pointer">
                Launch My Website <FiArrowRight size={20} />
             </Link>
           </div>
        </div>
      </div>

      {/* ─── FOOTER ─── */}
      <footer className="bg-slate-950 border-t border-slate-900/60 pt-24 pb-12 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-2 text-left">
              <div className="flex items-center gap-3.5 mb-6 group cursor-pointer">
                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-400 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-md">G</div>
                <span className="text-xl font-black text-white tracking-tighter">BoostSite <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400">Prime</span></span>
              </div>
              <p className="text-slate-400 max-w-xs leading-relaxed text-sm font-medium">
                The ultimate platform for modern entrepreneurs to deploy, manage, and scale digital systems with high performance and zero complexity.
              </p>
              <div className="flex gap-4 mt-8">
                 {[1,2,3,4].map(i => (
                    <div key={i} className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800/80 shadow-sm hover:border-violet-500/20 transition-all cursor-pointer flex items-center justify-center text-slate-500 hover:text-white">
                       <FiStar size={16} />
                    </div>
                 ))}
              </div>
            </div>
            <div className="text-left">
              <h4 className="font-black text-white text-xs uppercase tracking-[0.2em] mb-6">Platform</h4>
              <ul className="space-y-4 text-sm font-bold text-slate-400">
                <li><a href="#features" className="hover:text-violet-400 transition-colors flex items-center gap-2">Features <div className="w-1 h-1 rounded-full bg-violet-400" /></a></li>
                <li><a href="#pricing" className="hover:text-violet-400 transition-colors flex items-center gap-2">Pricing <div className="w-1 h-1 rounded-full bg-cyan-400" /></a></li>
                <li><Link to="/login" className="hover:text-violet-400 transition-colors flex items-center gap-2">Login <div className="w-1 h-1 rounded-full bg-rose-400" /></Link></li>
              </ul>
            </div>
            <div className="text-left">
              <h4 className="font-black text-white text-xs uppercase tracking-[0.2em] mb-6">Company</h4>
              <ul className="space-y-4 text-sm font-bold text-slate-400">
                <li><a href="#" className="hover:text-violet-400 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-violet-400 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-violet-400 transition-colors">Contact Support</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-900 pt-10 flex flex-col md:flex-row justify-between items-center gap-6 text-slate-500 text-xs font-black uppercase tracking-wider">
            <div>© {new Date().getFullYear()} BoostSite Prime. All rights reserved.</div>
            <div className="flex items-center gap-2">Fortified with <FiZap className="text-rose-400" fill="currentColor" /> for scaling builders</div>
          </div>
        </div>
      </footer>

    </div>
  );
}
