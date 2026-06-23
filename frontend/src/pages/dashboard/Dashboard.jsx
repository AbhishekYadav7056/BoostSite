import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    FiHome, FiGlobe, FiKey, FiBarChart2, FiFolder, FiFileText, 
    FiSettings, FiCreditCard, FiHeadphones, FiSearch, FiBell, 
    FiMoon, FiSun, FiPlus, FiMenu, FiCheckCircle, FiExternalLink, FiLogOut, FiMessageSquare
} from 'react-icons/fi';
import { FaRocket } from 'react-icons/fa';
import UpdateWebsiteForm from './UpdateWebsiteForm';
import EditSiteForm from './EditSiteForm';
import UpdatesList from './UpdatesList';
import EditGallery from './EditGallery';
import EditPages from './EditPages';
import InquiriesList from './InquiriesList';
import Pricing from './Pricing';
import Payment from './Payment';
import StoreSettings from './StoreSettings';
import MyOrders from './MyOrders';

const Dashboard = () => {
    const navigate = useNavigate();
    const [businessData, setBusinessData] = useState(null);
    const [userData, setUserData] = useState(null);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [searchTerm, setSearchTerm] = useState('');
    const [showFabMenu, setShowFabMenu] = useState(false);
    const [isDynamicWebsiteMenuOpen, setIsDynamicWebsiteMenuOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [editKeywords, setEditKeywords] = useState('');
    const [selectedPlan, setSelectedPlan] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const userString = localStorage.getItem("user");
                if (userString) {
                    setUserData(JSON.parse(userString));
                }

                const token = localStorage.getItem("token");
                const response = await axios.get('http://localhost:5000/api/business/my-business', {
                    headers: {
                        Authorization: `Bearer ${token}`
                    },
                    withCredentials: true
                });
                setBusinessData(response.data);
            } catch (error) {
                console.error("Error fetching data", error);
            }
        };

        fetchData();
    }, []);

    // Auto-update polling for dashboard and inquiries tabs
    useEffect(() => {
        let intervalId;
        if (activeTab === 'dashboard' || activeTab === 'inquiries' || activeTab === 'pricing') {
            intervalId = setInterval(async () => {
                try {
                    const token = localStorage.getItem("token");
                    if (!token) return;
                    const response = await axios.get('http://localhost:5000/api/business/my-business', {
                        headers: { Authorization: `Bearer ${token}` },
                        withCredentials: true
                    });
                    setBusinessData(response.data);
                } catch (error) {
                    console.error("Auto-update failed", error);
                }
            }, 5000);
        }
        return () => clearInterval(intervalId);
    }, [activeTab]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        navigate('/login');
    };

    const handleSaveKeywords = async (id) => {
        try {
            const token = localStorage.getItem("token");
            const keywordsArray = editKeywords.split(',').map(k => k.trim()).filter(k => k);
            
            await axios.put(`http://localhost:5000/api/business/update/${id}`, { seoKeywords: keywordsArray }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            const response = await axios.get('http://localhost:5000/api/business/my-business', {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            setBusinessData(response.data);
            setEditingId(null);
            alert('SEO Tags updated successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to update SEO tags.');
        }
    };

    const numUpdates = businessData?.updates?.length || 0;
    const baseTraffic = numUpdates > 0 ? (numUpdates * 15) + 30 : 0;
    const trafficData = numUpdates > 0 
        ? [baseTraffic, baseTraffic * 1.2, baseTraffic * 0.9, baseTraffic * 1.5, baseTraffic * 1.1, baseTraffic * 1.8, baseTraffic * 1.4].map(v => Math.round(v))
        : [0, 0, 0, 0, 0, 0, 0];

    return (
        <div className={`min-h-screen flex ${darkMode ? 'bg-gray-900 text-white' : 'bg-sky-50 text-gray-800'} font-sans overflow-x-hidden w-full max-w-full`}>
            
            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 z-50 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 w-64 shrink-0 border-r ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} flex flex-col transition-transform duration-300 ease-in-out`}>
                {/* Logo Area */}
                <div className="p-6 flex items-center gap-3 border-b border-gray-100">
                    <div className="w-10 h-10 bg-sky-400 rounded-lg flex items-center justify-center text-white text-xl">
                        <FaRocket />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg leading-tight truncate w-40" title={businessData?.businessName || 'Your Business'}>
                            {businessData?.businessName || 'Your Business'}
                        </h1>
                        {businessData?.domainName ? (
                            <a 
                                href={`/site/${businessData.domainName}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[10px] text-blue-500 hover:text-blue-600 hover:underline flex items-center gap-1 mt-0.5 truncate w-40"
                                title={`https://${businessData.domainName}.boostsite.com`}
                            >
                                <FiExternalLink /> {businessData.domainName}.boostsite.com
                            </a>
                        ) : (
                            <p className="text-xs text-gray-500">SEO Dashboard</p>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
                    <button onClick={() => setActiveTab('dashboard')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'dashboard' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <FiHome className="text-lg" /> Dashboard
                    </button>
                    <button onClick={() => setActiveTab('generate_seo')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'generate_seo' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <FiFileText className="text-lg" /> Generate SEO
                    </button>
                    <button onClick={() => setActiveTab('inquiries')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'inquiries' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <FiMessageSquare className="text-lg" /> Queries
                    </button>
                    <button onClick={() => setActiveTab('pricing')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'pricing' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                        <FiCreditCard className="text-lg" /> Pricing Plans
                    </button>
                    
                    <div className="pt-4 mt-4 border-t border-gray-100">
                        <button onClick={() => setActiveTab('store_orders')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'store_orders' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <span className="text-lg">🛒</span> Store Orders
                        </button>
                        <button onClick={() => setActiveTab('store_settings')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'store_settings' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <span className="text-lg">🏦</span> Payment QR Setup
                        </button>
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-100">
                        <button 
                            onClick={() => setIsDynamicWebsiteMenuOpen(!isDynamicWebsiteMenuOpen)} 
                            className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider hover:bg-gray-50 rounded-lg transition-colors"
                        >
                            <span>Dynamic Website</span>
                            <span className={`transform transition-transform ${isDynamicWebsiteMenuOpen ? 'rotate-180' : ''}`}>▼</span>
                        </button>
                        
                        {isDynamicWebsiteMenuOpen && (
                            <div className="mt-2 space-y-1 pl-2 border-l-2 border-gray-100 ml-3">
                                <button onClick={() => setActiveTab('edit_home')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_home' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> Home
                                </button>

                                <button onClick={() => setActiveTab('edit_products')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_products' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> Products
                                </button>
                                <button onClick={() => setActiveTab('edit_about')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_about' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> About
                                </button>
                                <button onClick={() => setActiveTab('edit_contact')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_contact' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> Contact
                                </button>
                                <button onClick={() => setActiveTab('edit_gallery')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_gallery' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> Gallery
                                </button>
                                <button onClick={() => setActiveTab('edit_pages')} className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${activeTab === 'edit_pages' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                                    <FiGlobe className="text-lg" /> Custom Pages
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-gray-100">
                        <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${activeTab === 'settings' ? 'bg-sky-50 text-sky-600 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
                            <FiSettings className="text-lg" /> Settings
                        </button>
                        <a href="mailto:boostsiteprime@gmail.com" className="w-full flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg text-sm">
                            <FiHeadphones className="text-lg" /> Support
                        </a>
                    </div>
                </nav>

                {/* Upgrade Promo */}
                <div className={`p-4 m-4 rounded-xl border relative overflow-hidden ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-sky-50 border-sky-100'}`}>
                    <div className="absolute -top-2 -left-2 text-sky-300 text-3xl"></div>
                    <h3 className={`font-bold mb-1 z-10 relative ${darkMode ? 'text-sky-400' : 'text-gray-800'}`}>Dynamic Website</h3>
                    <p className={`text-xs mb-4 z-10 relative ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>We power your dynamic website with SEO tags & automated updates.</p>
                    <button className="w-full py-2 bg-rose-400 hover:bg-rose-500 text-white font-medium rounded-lg text-sm transition-colors">
                        Learn More →
                    </button>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 min-w-0 flex flex-col h-screen overflow-hidden">
                
                {/* HEADER */}
                <header className={`h-20 px-4 sm:px-6 flex items-center justify-between gap-3 border-b ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-500 hover:text-gray-700 md:hidden">
                            <FiMenu className="text-2xl" />
                        </button>
                        <div>
                            <h2 className={`text-lg font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                Welcome back, {userData?.name || 'User'}! 
                                {businessData?.planName && (
                                    <span className={`ml-2 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter shadow-sm ${
                                        businessData.planName !== 'free' 
                                        ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white' 
                                        : 'bg-gray-100 text-gray-400'
                                    }`}>
                                        {businessData.planName} Plan
                                    </span>
                                )}
                            </h2>
                            {businessData?.isLive && (
                                <div className="flex items-center gap-2">
                                    <span className="flex items-center gap-1 text-[10px] font-black text-green-500 uppercase tracking-widest animate-pulse">
                                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Live Site
                                    </span>
                                    <a 
                                        href={`/site/${businessData.domainName}`} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="text-[11px] font-black text-sky-500 hover:text-sky-600 underline underline-offset-4"
                                        title="In production, this will be: domainName.boostsite.com"
                                    >
                                        Visit Live Site →
                                    </a>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-6 min-w-0">
                        {/* Search */}
                        <div className="hidden md:flex relative">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input 
                                type="text"  
                                value={searchTerm}
                                onChange={(e) => {
                                    setSearchTerm(e.target.value);
                                    if(e.target.value && activeTab !== 'generate_seo') setActiveTab('generate_seo');
                                }}
                                className="pl-10 pr-16 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 w-52 lg:w-64"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-gray-400 border px-1.5 rounded">Ctrl + K</div>
                        </div>

                        {/* Toggles & Icons */}
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <FiSun className="text-gray-400" />
                                <button onClick={() => setDarkMode(!darkMode)} className={`w-10 h-5 rounded-full relative transition-colors ${darkMode ? 'bg-sky-400' : 'bg-gray-200'}`}>
                                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${darkMode ? 'left-[22px]' : 'left-0.5'}`}></div>
                                </button>
                                <FiMoon className="text-gray-400" />
                            </div>
                            
                            <button className="relative text-gray-500 hover:text-gray-700">
                                <FiBell className="text-xl" />
                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-sky-400 border-2 border-white rounded-full"></span>
                            </button>

                            <div className="flex items-center gap-2 border-l pl-4 ml-2">
                                <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                                    {userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}
                                </div>
                                <div className="hidden md:block text-left mr-2">
                                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-500 leading-none mb-0.5"> {userData?.name || 'User'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* SCROLLABLE MAIN CONTENT */}
                <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6">
                    {activeTab === 'dashboard' && (
                        <div className="flex flex-col xl:flex-row gap-6 max-w-7xl mx-auto w-full min-w-0">
                            
                            {/* LEFT WIDE COLUMN */}
                            <div className="flex-1 space-y-6">
                                
                                {/* PREMIUM METRICS ROW */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                                    {/* Metric 1 */}
                                    <div className={`p-5 rounded-2xl border flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                        <div className="flex justify-between items-center z-10 relative">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform ${darkMode ? 'bg-orange-900/30 text-orange-400' : 'bg-orange-50 text-orange-500'}`}><FiGlobe /></div>
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 ${darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-50 text-green-600'}`}>Live</span>
                                        </div>
                                        <div className="z-10 relative">
                                            <h3 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>{businessData?.domainName ? '1' : '0'}</h3>
                                            <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active Domains</p>
                                        </div>
                                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-orange-50 to-orange-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                    </div>
                                    
                                    {/* Metric 2 */}
                                    <div className={`p-5 rounded-2xl border flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                        <div className="flex justify-between items-center z-10 relative">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform ${darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-50 text-green-500'}`}><FiKey /></div>
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 ${darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-50 text-green-600'}`}>+12%</span>
                                        </div>
                                        <div className="z-10 relative">
                                            <h3 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {businessData?.updates ? businessData.updates.reduce((acc, upd) => acc + (upd.seoKeywords?.length || 0), 0) : 0}
                                            </h3>
                                            <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Keywords Tracking</p>
                                        </div>
                                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-green-50 to-green-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                    </div>

                                    {/* Metric 3 */}
                                    <div className={`p-5 rounded-2xl border flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                        <div className="flex justify-between items-center z-10 relative">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform ${darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-50 text-purple-500'}`}><FiBarChart2 /></div>
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 ${darkMode ? 'bg-purple-900/30 text-purple-400' : 'bg-purple-50 text-purple-600'}`}>Good</span>
                                        </div>
                                        <div className="z-10 relative">
                                            <h3 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {businessData?.updates?.length > 0 ? Math.min(98, 65 + (businessData.updates.length * 4)) : '0'}<span className="text-sm font-medium text-gray-400">/100</span>
                                            </h3>
                                            <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Overall SEO Health</p>
                                        </div>
                                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-purple-50 to-purple-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                    </div>

                                    {/* Metric 4 */}
                                    <div className={`p-5 rounded-2xl border flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                        <div className="flex justify-between items-center z-10 relative">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform ${darkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-50 text-blue-500'}`}><FiFolder /></div>
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-bold flex items-center gap-1 ${darkMode ? 'bg-blue-900/30 text-blue-400' : 'bg-blue-50 text-blue-600'}`}>Est</span>
                                        </div>
                                        <div className="z-10 relative">
                                            <h3 className={`text-2xl font-black tracking-tight ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                                                {businessData?.updates?.length > 0 ? ((businessData.updates.length * 124) + 342).toLocaleString() : '0'}
                                            </h3>
                                            <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Monthly Traffic</p>
                                        </div>
                                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-gradient-to-br from-blue-50 to-blue-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
                                    </div>
                                </div>

                                {/* PERFORMANCE CHART & CTA */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Chart */}
                                    <div className={`lg:col-span-2 rounded-2xl border p-6 shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                        <div className="flex justify-between items-center mb-6">
                                            <div>
                                                <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Traffic Overview</h3>
                                                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Estimated organic traffic based on your SEO updates</p>
                                            </div>
                                            <select className={`border text-xs px-3 py-1.5 rounded-lg outline-none cursor-pointer ${darkMode ? 'bg-gray-700 border-gray-600 text-gray-300' : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'}`}>
                                                <option>Last 7 Days</option>
                                                <option>Last 30 Days</option>
                                            </select>
                                        </div>
                                        
                                        <div className={`h-52 flex items-end justify-between gap-2 pt-4 border-b pb-2 relative ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                                            {/* Y-axis lines */}
                                            <div className={`absolute top-4 left-0 w-full border-t border-dashed ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}></div>
                                            <div className={`absolute top-1/2 left-0 w-full border-t border-dashed ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}></div>
                                            
                                            {trafficData.map((val, i) => {
                                                const maxVal = Math.max(...trafficData) || 100;
                                                const percentage = (val / maxVal) * 100;
                                                return (
                                                    <div key={i} className="w-full flex flex-col items-center gap-2 group z-10 h-full justify-end">
                                                        <div className={`w-full sm:w-10 rounded-t-lg relative flex items-end justify-center transition-colors cursor-pointer ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-sky-50 hover:bg-sky-100'}`} style={{ height: '100%' }}>
                                                            <div className="w-full bg-sky-400 rounded-t-lg transition-all duration-1000 ease-out shadow-[0_-2px_10px_rgba(250,204,21,0.3)]" style={{ height: `${percentage}%` }}></div>
                                                            {/* Tooltip */}
                                                            <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-gray-800 text-white text-[10px] py-1 px-2 rounded transition-opacity shadow-lg whitespace-nowrap z-20">
                                                                {val} visits
                                                            </div>
                                                        </div>
                                                        <span className="text-[10px] text-gray-400 font-medium">
                                                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Action Card */}
                                    <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-6 text-white shadow-md relative overflow-hidden flex flex-col justify-between">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400 opacity-10 rounded-full blur-3xl"></div>
                                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-400 opacity-10 rounded-full blur-2xl"></div>
                                        
                                        <div className="z-10">
                                            <div className="w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center text-sky-400 text-2xl mb-4">
                                                <FaRocket />
                                            </div>
                                            <h3 className="text-xl font-bold mb-2">Grow Your SEO</h3>
                                            <p className="text-sm text-gray-300 mb-6 leading-relaxed">
                                                Generate regular updates with targeted keywords to instantly boost your domain's organic ranking.
                                            </p>
                                        </div>
                                        
                                        <button 
                                            onClick={() => setShowUpdateModal(true)}
                                            className="w-full bg-rose-400 hover:bg-rose-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-rose-400/20 transition-all hover:-translate-y-0.5 z-10 flex items-center justify-center gap-2"
                                        >
                                            <FiPlus /> Create New Update
                                        </button>
                                    </div>
                                </div>

                                {/* KEYWORDS TABLE */}
                                <div className={`rounded-2xl border shadow-sm overflow-hidden ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className={`p-6 border-b flex justify-between items-center ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-gray-50/30'}`}>
                                        <div>
                                            <h3 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Top Performing Keywords</h3>
                                            <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Keywords driving the most traffic to your domain</p>
                                        </div>
                                        <button onClick={() => setActiveTab('generate_seo')} className={`text-sm font-medium px-3 py-1.5 rounded-lg transition-colors ${darkMode ? 'bg-sky-900/30 text-sky-400 hover:text-sky-300' : 'bg-sky-50 text-sky-500 hover:text-sky-600'}`}>View All</button>
                                    </div>
                                    <div className="overflow-x-auto w-full">
                                        <table className="w-full min-w-[700px] text-left text-sm">
                                            <thead className={`text-xs uppercase tracking-wider border-b ${darkMode ? 'bg-gray-800 text-gray-400 border-gray-700' : 'bg-white text-gray-400 border-gray-100'}`}>
                                                <tr>
                                                    <th className="px-6 py-4 font-medium">Target Keyword</th>
                                                    <th className="px-6 py-4 font-medium">Search Volume</th>
                                                    <th className="px-6 py-4 font-medium">Difficulty</th>
                                                    <th className="px-6 py-4 font-medium text-right">Trend</th>
                                                </tr>
                                            </thead>
                                            <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-50'}`}>
                                                {businessData?.updates?.flatMap(u => u.seoKeywords || []).slice(0, 4).length > 0 ? (
                                                    businessData.updates.flatMap(u => u.seoKeywords || []).slice(0, 4).map((kw, i) => {
                                                        const searchVol = (kw.length * 120) + (i * 200) + 1500;
                                                        const difficulty = ['Easy', 'Medium', 'Hard'][i % 3];
                                                        const diffPercent = ((i % 3) + 1) * 25 + 10;
                                                        return (
                                                            <tr key={i} className={`transition-colors group ${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50/50'}`}>
                                                                <td className={`px-6 py-4 font-medium capitalize flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-sky-400 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                                                                    {kw.replace(/-/g, ' ')}
                                                                </td>
                                                                <td className={`px-6 py-4 font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>{searchVol} <span className="text-gray-400 text-[10px] font-normal">/mo</span></td>
                                                                <td className="px-6 py-4">
                                                                    <div className="flex items-center gap-3">
                                                                        <div className={`w-20 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-gray-600' : 'bg-gray-100'}`}>
                                                                            <div className={`h-full ${['bg-green-400', 'bg-sky-400', 'bg-orange-400'][i%3]}`} style={{width: `${diffPercent}%`}}></div>
                                                                        </div>
                                                                        <span className="text-[10px] font-medium text-gray-500 w-10">{difficulty}</span>
                                                                    </div>
                                                                </td>
                                                                <td className="px-6 py-4 text-right">
                                                                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md border inline-block ${darkMode ? 'text-green-400 bg-green-900/30 border-green-800' : 'text-green-600 bg-green-50 border-green-100'}`}>+{12 + (i * 4)}% ↑</span>
                                                                </td>
                                                            </tr>
                                                        )
                                                    })
                                                ) : (
                                                    <tr>
                                                        <td colSpan="4" className="px-6 py-12 text-center">
                                                            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-xl ${darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-50 text-gray-300'}`}><FiSearch /></div>
                                                            <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>No keywords tracking yet</p>
                                                            <p className="text-gray-400 text-xs mt-1">Generate an update to start analyzing keywords.</p>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {/* RIGHT SIDEBAR (300px) */}
                            <div className="w-full xl:w-80 xl:shrink-0 flex flex-col gap-6">
                                
                                {/* RECENT ACTIVITY */}
                                <div className={`rounded-xl border shadow-sm p-5 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className="flex justify-between items-center mb-6">
                                        <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Recent Activity</h3>
                                        <button className={`text-[10px] px-2 py-1 rounded transition-colors ${darkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>View All</button>
                                    </div>
                                    {businessData?.updates && businessData.updates.length > 0 ? (
                                        <div className="space-y-4">
                                            {businessData.updates.slice(0, 3).map((upd, idx) => (
                                                <div key={idx} className="flex gap-3">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs ${darkMode ? 'bg-green-900/30 text-green-400' : 'bg-green-50 text-green-500'}`}>
                                                        <FiCheckCircle />
                                                    </div>
                                                    <div>
                                                        <p className={`text-xs font-medium ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>Added new update</p>
                                                        <p className={`text-[10px] truncate w-40 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{upd.title}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-8 text-center">
                                            <div className={`w-16 h-16 rounded-lg flex items-center justify-center mb-3 text-2xl relative ${darkMode ? 'bg-sky-900/30' : 'bg-sky-50'}`}>
                                                📋
                                                <div className={`absolute -bottom-1 -right-1 rounded-full p-0.5 shadow-sm text-xs ${darkMode ? 'bg-gray-800' : 'bg-white'}`}>🕒</div>
                                            </div>
                                            <h4 className={`font-bold text-sm mb-1 ${darkMode ? 'text-white' : 'text-gray-800'}`}>No recent activity</h4>
                                            <p className={`text-xs max-w-[200px] ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Your recent actions will appear here.</p>
                                        </div>
                                    )}
                                </div>

                                {/* SEO TIPS */}
                                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                        <span className="text-sky-500">💡</span> SEO Tips
                                    </h3>
                                    <ul className="space-y-3">
                                        <li className="flex items-start gap-2 text-xs text-gray-600">
                                            <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" /> Use long-tail keywords to rank faster
                                        </li>
                                        <li className="flex items-start gap-2 text-xs text-gray-600">
                                            <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" /> Optimize your content for search intent
                                        </li>
                                        <li className="flex items-start gap-2 text-xs text-gray-600">
                                            <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" /> Add internal links to boost SEO
                                        </li>
                                        <li className="flex items-start gap-2 text-xs text-gray-600">
                                            <FiCheckCircle className="text-green-500 mt-0.5 flex-shrink-0" /> Keep your content updated regularly
                                        </li>
                                    </ul>
                                </div>

                                {/* PROMO CARD */}
                                <div className="bg-gray-900 rounded-xl p-6 text-white relative overflow-hidden">
                                    <FaRocket className="absolute -left-2 top-1/2 -translate-y-1/2 text-7xl text-white/10" />
                                    <div className="relative z-10 pl-6">
                                        <h3 className="font-bold text-lg mb-2 text-sky-400">Dynamic Website</h3>
                                        <p className="text-xs text-gray-300 mb-4">With BoostSite, your website is dynamic. Every update generates real-time SEO pages that rank instantly.</p>
                                        <a href={`/site/${businessData?.domainName}`} target="_blank" rel="noopener noreferrer" className="inline-block bg-sky-400 hover:bg-sky-500 text-gray-900 font-bold py-2 px-4 rounded text-xs transition-colors">
                                            View Live Site →
                                        </a>
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}

                    {activeTab === 'generate_seo' && (
                        <div className="max-w-5xl mx-auto space-y-6">
                            <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-800">Generated SEO History</h2>
                                        <p className="text-sm text-gray-500 mt-1">View all keywords and domains generated from your updates.</p>
                                    </div>
                                    <button onClick={() => setShowUpdateModal(true)} className="px-4 py-2 bg-rose-400 hover:bg-rose-500 text-white rounded-lg text-sm font-medium transition-colors">
                                        + New Update
                                    </button>
                                </div>
                                
                                {businessData?.updates && businessData.updates.length > 0 ? (
                                    <div className="space-y-6">
                                        {businessData.updates.filter(update => {
                                            if (!searchTerm) return true;
                                            const term = searchTerm.toLowerCase();
                                            return update.title.toLowerCase().includes(term) || 
                                                   (update.description && update.description.toLowerCase().includes(term)) ||
                                                   (update.seoKeywords && update.seoKeywords.some(kw => kw.toLowerCase().includes(term)));
                                        }).map((update, idx) => (
                                            <div key={idx} className="border border-gray-100 rounded-lg p-5 hover:border-sky-200 transition-colors relative">
                                                <button 
                                                    onClick={async () => {
                                                        if(window.confirm('Are you sure you want to delete this update and its generated SEO?')) {
                                                            try {
                                                                const token = localStorage.getItem('token');
                                                                await axios.delete(`http://localhost:5000/api/business/update/${update._id}`, {
                                                                    headers: { Authorization: `Bearer ${token}` }
                                                                });
                                                                setBusinessData(prev => ({
                                                                    ...prev,
                                                                    updates: prev.updates.filter(u => u._id !== update._id)
                                                                }));
                                                            } catch (e) {
                                                                alert('Failed to delete update');
                                                            }
                                                        }
                                                    }}
                                                    className="absolute top-4 right-4 text-red-400 hover:text-red-600 transition-colors bg-red-50 hover:bg-red-100 p-2 rounded-md"
                                                    title="Delete SEO Data"
                                                >
                                                    Delete
                                                </button>
                                                
                                                <div className="flex justify-between items-start mb-4 pr-20">
                                                    <h3 className="font-bold text-gray-800 text-lg">{update.title}</h3>
                                                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">
                                                        {new Date(update.date).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-4 truncate pr-20">{update.description}</p>
                                                <div>
                                                    <div className="flex justify-between items-center mb-2">
                                                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Generated Keywords</h4>
                                                        {editingId !== update._id && (
                                                            <button 
                                                                onClick={() => {
                                                                    setEditingId(update._id);
                                                                    setEditKeywords(update.seoKeywords ? update.seoKeywords.join(', ') : '');
                                                                }} 
                                                                className="text-xs font-bold text-sky-500 hover:text-sky-600"
                                                            >
                                                                Edit Tags
                                                            </button>
                                                        )}
                                                    </div>
                                                    
                                                    {editingId === update._id ? (
                                                        <div className="space-y-3">
                                                            <textarea 
                                                                value={editKeywords}
                                                                onChange={(e) => setEditKeywords(e.target.value)}
                                                                className="w-full border border-sky-300 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 h-24"
                                                                placeholder="Comma separated keywords..."
                                                            />
                                                            <div className="flex justify-end gap-2">
                                                                <button onClick={() => setEditingId(null)} className="px-4 py-2 text-gray-500 hover:text-gray-700 text-sm font-bold bg-gray-100 rounded-lg transition-colors">
                                                                    Cancel
                                                                </button>
                                                                <button onClick={() => handleSaveKeywords(update._id)} className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-bold hover:bg-sky-600 shadow-sm transition-colors">
                                                                    Save Tags
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-wrap gap-2">
                                                            {update.seoKeywords?.length > 0 ? update.seoKeywords.map((kw, i) => (
                                                                <button 
                                                                    key={i}
                                                                    onClick={() => navigate(`/dashboard/site/${businessData.domainName}/search/${encodeURIComponent(kw.replace(/\s+/g, '-').toLowerCase())}`)}
                                                                    title="View this dynamic SEO website"
                                                                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${darkMode ? 'bg-sky-900/30 text-sky-500 border-sky-700/50 hover:bg-sky-800/40' : 'bg-sky-50 text-sky-700 border-sky-100 hover:bg-sky-100 hover:border-sky-300'}`}
                                                                >
                                                                    {kw.replace(/-/g, ' ')}
                                                                </button>
                                                            )) : (
                                                                <span className="text-xs text-gray-400">No keywords generated</span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-16">
                                        <div className="w-16 h-16 bg-gray-50 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                                            <FiSearch />
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-800">No History Found</h3>
                                        <p className="text-sm text-gray-500 mt-2">Generate your first SEO domain by creating an update.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className="max-w-3xl mx-auto space-y-6">
                            <div className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6 border-b border-gray-100 pb-4">Account Settings</h2>
                                
                                <div className="space-y-8">
                                    {/* Profile Info */}
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-800 mb-4">Profile Information</h3>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-2xl font-bold">
                                                {userData?.name ? userData.name.charAt(0).toUpperCase() : 'U'}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800">{userData?.name || 'User'}</p>
                                                <p className="text-sm text-gray-500">{userData?.email || 'email@example.com'}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Security Section */}
                                    <div className="border-t border-gray-100 pt-6">
                                        <h3 className="text-lg font-medium text-gray-800 mb-2">Security</h3>
                                        <p className="text-sm text-gray-500 mb-4">Manage your password and security settings.</p>
                                        <button 
                                            onClick={() => navigate('/forgot-password')}
                                            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
                                        >
                                            Reset Password
                                        </button>
                                    </div>

                                    {/* Danger Zone */}
                                    <div className="border-t border-red-100 pt-6 mt-6">
                                        <p className="text-sm text-gray-500 mb-4">Sign out of your account to end this session securely.</p>
                                        <button 
                                            onClick={handleLogout}
                                            className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-2"
                                        >
                                            <FiLogOut /> Logout
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {['edit_home', 'edit_about', 'edit_products', 'edit_contact'].includes(activeTab) && (
                        <EditSiteForm 
                            section={activeTab.replace('edit_', '')} 
                            businessData={businessData} 
                            refreshData={async () => {
                                const token = localStorage.getItem("token");
                                const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                                    headers: { Authorization: `Bearer ${token}` },
                                    withCredentials: true 
                                });
                                setBusinessData(response.data);
                            }} 
                        />
                    )}

                    {activeTab === 'edit_updates' && (
                        <UpdatesList 
                            businessData={businessData}
                            refreshData={async () => {
                                const token = localStorage.getItem("token");
                                const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                                    headers: { Authorization: `Bearer ${token}` },
                                    withCredentials: true 
                                });
                                setBusinessData(response.data);
                            }}
                        />
                    )}

                    {activeTab === 'edit_gallery' && (
                        <EditGallery 
                            businessData={businessData}
                            refreshData={async () => {
                                const token = localStorage.getItem("token");
                                const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                                    headers: { Authorization: `Bearer ${token}` },
                                    withCredentials: true 
                                });
                                setBusinessData(response.data);
                            }}
                        />
                    )}

                    {activeTab === 'edit_pages' && (
                        <EditPages 
                            businessData={businessData}
                            refreshData={async () => {
                                const token = localStorage.getItem("token");
                                const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                                    headers: { Authorization: `Bearer ${token}` },
                                    withCredentials: true 
                                });
                                setBusinessData(response.data);
                            }}
                        />
                    )}

                    {activeTab === 'inquiries' && (
                        <InquiriesList 
                            businessData={businessData}
                            refreshData={async () => {
                                const token = localStorage.getItem("token");
                                const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                                    headers: { Authorization: `Bearer ${token}` },
                                    withCredentials: true 
                                });
                                setBusinessData(response.data);
                            }}
                        />
                    )}

                    {activeTab === 'pricing' && (
                        <Pricing onSelectPlan={(plan) => {
                            setSelectedPlan(plan);
                            setActiveTab('payment');
                        }} />
                    )}

                    {activeTab === 'payment' && (
                        <Payment 
                            selectedPlan={selectedPlan} 
                            businessData={businessData} 
                            onBack={() => setActiveTab('pricing')} 
                        />
                    )}

                    {activeTab === 'store_settings' && (
                        <StoreSettings 
                            businessData={businessData} 
                            setBusinessData={setBusinessData} 
                        />
                    )}

                    {activeTab === 'store_orders' && (
                        <MyOrders />
                    )}
                </main>
            </div>

            {/* FLOATING ACTION BUTTON */}
            <div className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-50 flex flex-col items-end gap-3">
                {showFabMenu && (
                    <button 
                        onClick={() => {
                            setShowFabMenu(false);
                            setShowUpdateModal(true);
                        }}
                        className={`px-4 py-2 rounded-lg shadow-lg border font-bold text-sm flex items-center gap-2 whitespace-nowrap transition-all hover:-translate-y-1 ${darkMode ? 'bg-gray-800 border-gray-700 text-white hover:bg-gray-700' : 'bg-white border-gray-100 text-gray-800 hover:bg-gray-50'}`}
                    >
                        <span className="text-xl"></span> Update Website
                    </button>
                )}
                <button 
                    onClick={() => setShowFabMenu(!showFabMenu)}
                    className="w-14 h-14 bg-rose-400 hover:bg-rose-500 rounded-full flex items-center justify-center text-white text-2xl shadow-lg transition-transform hover:scale-105"
                >
                    <FiPlus className={`transition-transform duration-200 ${showFabMenu ? 'rotate-45' : ''}`} />
                </button>
            </div>

            {/* Update Modal */}
            {showUpdateModal && (
                <UpdateWebsiteForm 
                    closeModal={() => setShowUpdateModal(false)} 
                    existingData={businessData}
                    refreshData={async () => {
                        const token = localStorage.getItem("token");
                        const response = await axios.get('http://localhost:5000/api/business/my-business', { 
                            headers: { Authorization: `Bearer ${token}` },
                            withCredentials: true 
                        });
                        setBusinessData(response.data);
                    }}
                    onSuccess={() => setActiveTab('generate_seo')}
                />
            )}
        </div>
    );
};

export default Dashboard;