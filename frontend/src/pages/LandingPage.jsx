import React from 'react';
import { Link } from 'react-router-dom';
import { FiCheck, FiArrowRight } from 'react-icons/fi';

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-gray-50 font-sans selection:bg-sky-500 selection:text-white">
            {/* Navbar */}
            <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-20 items-center">
                        <div className="flex-shrink-0 flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-sky-400 to-sky-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">G</div>
                            <span className="text-2xl font-black text-gray-900 tracking-tight">GoTech</span>
                        </div>
                        <div className="hidden md:flex space-x-8">
                            <a href="#features" className="text-gray-600 hover:text-sky-600 font-medium transition">Features</a>
                            <a href="#pricing" className="text-gray-600 hover:text-sky-600 font-medium transition">Pricing</a>
                            <a href="#about" className="text-gray-600 hover:text-sky-600 font-medium transition">About</a>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Link to="/login" className="text-gray-600 hover:text-sky-600 font-bold transition">Log in</Link>
                            <Link to="/signup" className="bg-gray-900 hover:bg-sky-600 text-white px-5 py-2.5 rounded-full font-bold transition-colors shadow-lg hover:shadow-sky-500/30">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-sky-50 text-sky-700 font-semibold text-sm mb-8 border border-sky-100">
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-500"></span>
                    </span>
                    The Ultimate  Website Builder
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-gray-900 tracking-tight mb-8 leading-tight">
                    Build your business website <br className="hidden md:block"/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-sky-600">in seconds, not days.</span>
                </h1>
                <p className="text-xl text-gray-500 mb-10 max-w-3xl mx-auto leading-relaxed">
                    GoTech empowers small businesses, retailers, and professionals to create stunning, AI-driven websites with zero coding required. Manage your leads, update content, and grow your brand effortlessly.
                </p>
                <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                    <Link to="/signup" className="w-full sm:w-auto bg-sky-500 hover:bg-sky-600 text-white px-8 py-4 rounded-full font-bold text-lg transition-all shadow-xl shadow-sky-500/30 flex items-center justify-center gap-2">
                        Start Building Free <FiArrowRight />
                    </Link>
                    <a href="#pricing" className="w-full sm:w-auto bg-white hover:bg-gray-50 text-gray-900 border border-gray-200 px-8 py-4 rounded-full font-bold text-lg transition-colors flex items-center justify-center">
                        View Pricing
                    </a>
                </div>
            </div>

            {/* Features */}
            <div id="features" className="py-24 bg-white border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-black text-gray-900 mb-4">Everything you need to succeed online</h2>
                        <p className="text-gray-500 text-lg">Powerful tools wrapped in a beautiful, easy-to-use interface.</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-14 h-14 bg-sky-100 rounded-2xl flex items-center justify-center text-sky-500 text-2xl mb-6">🤖</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">AI SEO Generator</h3>
                            <p className="text-gray-500 leading-relaxed">Automatically generate high-ranking SEO tags and descriptions for every update you post.</p>
                        </div>
                        <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-14 h-14 bg-rose-100 rounded-2xl flex items-center justify-center text-rose-500 text-2xl mb-6">✨</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Premium Design</h3>
                            <p className="text-gray-500 leading-relaxed">Your site comes pre-built with a stunning layout, glassmorphism effects, and modern typography.</p>
                        </div>
                        <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 hover:shadow-lg transition-shadow">
                            <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-center text-green-500 text-2xl mb-6">📱</div>
                            <h3 className="text-xl font-bold text-gray-900 mb-3">Fully Responsive</h3>
                            <p className="text-gray-500 leading-relaxed">Your website will look perfect on every device, from the largest desktop monitors to mobile phones.</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pricing Section */}
            <div id="pricing" className="py-24 bg-gray-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-4xl font-black text-gray-900 mb-4">Simple, transparent pricing</h2>
                        <p className="text-gray-500 text-lg">Choose the perfect plan to get your business online today.</p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {/* Basic Plan */}
                        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Starter</h3>
                            <p className="text-gray-500 mb-6 text-sm">Perfect for trying out GoTech.</p>
                            <div className="mb-6">
                                <span className="text-4xl font-black text-gray-900">Free</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> GoTech Subdomain</li>
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> Basic AI SEO</li>
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> Standard Theme</li>
                            </ul>
                            <Link to="/signup" className="block w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold text-center rounded-xl transition-colors">
                                Get Started
                            </Link>
                        </div>

                        {/* Pro Plan */}
                        <div className="bg-gray-900 p-8 rounded-3xl border border-sky-500 shadow-2xl relative transform md:-translate-y-4">
                            <div className="absolute top-0 right-8 transform -translate-y-1/2">
                                <span className="bg-sky-500 text-white px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider">Most Popular</span>
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">Professional</h3>
                            <p className="text-gray-400 mb-6 text-sm">Everything you need to grow.</p>
                            <div className="mb-6">
                                <span className="text-4xl font-black text-white">$9.99</span>
                                <span className="text-gray-400">/month</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-gray-300 gap-3"><FiCheck className="text-sky-400" /> Custom Domain Support</li>
                                <li className="flex items-center text-gray-300 gap-3"><FiCheck className="text-sky-400" /> Advanced AI Generation</li>
                                <li className="flex items-center text-gray-300 gap-3"><FiCheck className="text-sky-400" /> Premium Themes</li>
                                <li className="flex items-center text-gray-300 gap-3"><FiCheck className="text-sky-400" /> Remove GoTech Branding</li>
                            </ul>
                            <Link to="/signup" className="block w-full py-3 px-4 bg-sky-500 hover:bg-sky-600 text-white font-bold text-center rounded-xl transition-colors shadow-lg shadow-sky-500/20">
                                Start Pro Trial
                            </Link>
                        </div>

                        {/* Agency Plan */}
                        <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Agency</h3>
                            <p className="text-gray-500 mb-6 text-sm">For managing multiple businesses.</p>
                            <div className="mb-6">
                                <span className="text-4xl font-black text-gray-900">$29.99</span>
                                <span className="text-gray-500">/month</span>
                            </div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> Multiple Domains</li>
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> Priority Support</li>
                                <li className="flex items-center text-gray-600 gap-3"><FiCheck className="text-sky-500" /> API Access</li>
                            </ul>
                            <Link to="/signup" className="block w-full py-3 px-4 bg-gray-50 hover:bg-gray-100 text-gray-900 font-bold text-center rounded-xl transition-colors">
                                Contact Sales
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200 pt-16 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8 mb-12">
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="w-6 h-6 bg-sky-500 rounded flex items-center justify-center text-white font-bold text-xs">G</div>
                                <span className="text-xl font-black text-gray-900 tracking-tight">GoTech</span>
                            </div>
                            <p className="text-gray-500 max-w-sm">
                                Empowering businesses to build, manage, and scale their online presence with the power of AI.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Platform</h4>
                            <ul className="space-y-2 text-gray-500">
                                <li><a href="#" className="hover:text-sky-500">Features</a></li>
                                <li><a href="#pricing" className="hover:text-sky-500">Pricing</a></li>
                                <li><Link to="/login" className="hover:text-sky-500">Login</Link></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold text-gray-900 mb-4">Company</h4>
                            <ul className="space-y-2 text-gray-500">
                                <li><a href="#" className="hover:text-sky-500">About Us</a></li>
                                <li><a href="#" className="hover:text-sky-500">Contact</a></li>
                                <li><a href="#" className="hover:text-sky-500">Privacy Policy</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-100 pt-8 text-center text-gray-400 text-sm">
                        © {new Date().getFullYear()} GoTech. All rights reserved.
                    </div>
                </div>
            </footer>
        </div>
    );
}
