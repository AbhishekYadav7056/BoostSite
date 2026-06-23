import React from 'react';
import { FiCheck, FiStar } from 'react-icons/fi';

const Pricing = ({ onSelectPlan }) => {
    const plans = [
        { name: 'Basic', price: 1 },
        { name: 'Medium', price: 1 },
        { name: 'Advance', price: 1 }
    ];

    return (
        <div className="max-w-6xl mx-auto p-6">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-black text-gray-800 mb-4">Choose Your Plan</h2>
                <p className="text-gray-500 max-w-2xl mx-auto">
                    Upgrade your dynamic website experience with advanced SEO tools, premium templates, and priority support.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
                {/* Basic Plan */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 hover:shadow-xl transition-shadow relative overflow-hidden">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Basic</h3>
                    <p className="text-gray-500 text-sm mb-6">Perfect for getting started</p>
                    <div className="text-4xl font-black text-gray-900 mb-6">
                        ₹1<span className="text-lg text-gray-500 font-normal">/mo</span>
                    </div>
                    
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Dynamic Website
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Basic SEO Tags
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Standard Support
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-400 opacity-50">
                            <FiCheck className="shrink-0" /> Custom Domain
                        </li>
                    </ul>

                    <button 
                        onClick={() => onSelectPlan({ name: 'Basic', price: 1 })}
                        className="w-full py-3 px-6 rounded-xl font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 transition-colors"
                    >
                        Buy Basic
                    </button>
                </div>

                {/* Medium / Popular Plan */}
                <div className="bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl p-8 transform md:-translate-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-gradient-to-r from-sky-400 to-blue-500 text-white text-[10px] font-black uppercase tracking-widest py-1 px-4 rounded-bl-xl">
                        Most Popular
                    </div>
                    
                    <div className="flex items-center gap-2 mb-2 text-sky-400">
                        <FiStar className="fill-current" />
                        <h3 className="text-xl font-bold text-white">Medium</h3>
                    </div>
                    <p className="text-slate-400 text-sm mb-6">Best for growing businesses</p>
                    <div className="text-4xl font-black text-white mb-6">
                        ₹1<span className="text-lg text-slate-500 font-normal">/mo</span>
                    </div>
                    
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3 text-sm text-slate-300">
                            <div className="w-5 h-5 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
                                <FiCheck className="text-sky-400 text-xs" /> 
                            </div>
                            Everything in Basic
                        </li>
                        <li className="flex items-center gap-3 text-sm text-slate-300">
                            <div className="w-5 h-5 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
                                <FiCheck className="text-sky-400 text-xs" /> 
                            </div>
                            Custom Domain Integration
                        </li>
                        <li className="flex items-center gap-3 text-sm text-slate-300">
                            <div className="w-5 h-5 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
                                <FiCheck className="text-sky-400 text-xs" /> 
                            </div>
                            Advanced AI SEO Tools
                        </li>
                        <li className="flex items-center gap-3 text-sm text-slate-300">
                            <div className="w-5 h-5 rounded-full bg-sky-500/20 flex items-center justify-center shrink-0">
                                <FiCheck className="text-sky-400 text-xs" /> 
                            </div>
                            Priority Support
                        </li>
                    </ul>

                    <button 
                        onClick={() => onSelectPlan({ name: 'Medium', price: 1 })}
                        className="w-full py-3 px-6 rounded-xl font-bold text-white bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 shadow-lg shadow-sky-500/25 transition-all"
                    >
                        Buy Medium
                    </button>
                </div>

                {/* Advance Plan */}
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 hover:shadow-xl transition-shadow relative overflow-hidden">
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Advance</h3>
                    <p className="text-gray-500 text-sm mb-6">For absolute power & scale</p>
                    <div className="text-4xl font-black text-gray-900 mb-6">
                        ₹1<span className="text-lg text-gray-500 font-normal">/mo</span>
                    </div>
                    
                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Everything in Medium
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Unlimited Custom Pages
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Dedicated Account Manager
                        </li>
                        <li className="flex items-center gap-3 text-sm text-gray-600">
                            <FiCheck className="text-green-500 shrink-0" /> Custom API Access
                        </li>
                    </ul>

                    <button 
                        onClick={() => onSelectPlan({ name: 'Advance', price: 1 })}
                        className="w-full py-3 px-6 rounded-xl font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 transition-colors"
                    >
                        Buy Advance
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Pricing;
