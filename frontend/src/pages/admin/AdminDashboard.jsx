import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    FiUsers, FiCheckCircle, FiStar, FiSearch, FiLogOut, 
    FiGlobe, FiMoon, FiSun, FiShield, FiHome, FiBriefcase, FiBarChart2, 
    FiSettings, FiActivity, FiFileText, FiChevronDown, FiBell, 
    FiArrowUp, FiArrowRight, FiPlus, FiArrowLeft, FiMoreVertical,
    FiCalendar, FiMenu, FiX, FiCreditCard
} from 'react-icons/fi';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [adminUser, setAdminUser] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [darkMode, setDarkMode] = useState(false);
    const [activeTab, setActiveTab] = useState('users');
    const [setupModalOpen, setSetupModalOpen] = useState(false);
    const [setupUser, setSetupUser] = useState(null);
    const [setupForm, setSetupForm] = useState({ businessName: '', category: '', domainName: '' });
    const [setupLoading, setSetupLoading] = useState(false);
    const [payments, setPayments] = useState([]);
    const [globalSettings, setGlobalSettings] = useState({
        upiId: '', bankName: '', accountNumber: '', ifscCode: '', supportEmail: '', supportPhone: '', qrCodeImage: ''
    });
    const [settingsLoading, setSettingsLoading] = useState(false);
    const [qrFile, setQrFile] = useState(null);

    useEffect(() => {
        const fetchAdminData = async () => {
            try {
                const token = localStorage.getItem("token");
                const userStr = localStorage.getItem("user");
                if (userStr) {
                    setAdminUser(JSON.parse(userStr));
                }

                const config = { headers: { Authorization: `Bearer ${token}` } };
                
                const [statsRes, usersRes, paymentsRes, settingsRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/admin/stats', config),
                    axios.get('http://localhost:5000/api/admin/users', config),
                    axios.get('http://localhost:5000/api/payments/admin/all', config),
                    axios.get('http://localhost:5000/api/admin/settings', config)
                ]);

                setStats(statsRes.data.stats);
                setUsers(usersRes.data);
                setPayments(paymentsRes.data.payments);
                setGlobalSettings(settingsRes.data);
            } catch (error) {
                console.error("Error fetching admin data:", error);
                if (error.response?.status === 401 || error.response?.status === 403) {
                    navigate('/login');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchAdminData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("onboardingCompleted");
        document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        navigate('/login');
    };

    const handleSetupSubmit = async (e) => {
        e.preventDefault();
        setSetupLoading(true);
        try {
            const token = localStorage.getItem("token");
            await axios.post('http://localhost:5000/api/admin/business', {
                userId: setupUser._id,
                businessName: setupForm.businessName,
                category: setupForm.category,
                domainName: setupForm.domainName
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            // Refresh users list
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const usersRes = await axios.get('http://localhost:5000/api/admin/users', config);
            setUsers(usersRes.data);
            
            setSetupModalOpen(false);
            setSetupUser(null);
            setSetupForm({ businessName: '', category: '', domainName: '' });
        } catch (error) {
            console.error("Setup error:", error);
            alert(error.response?.data?.message || 'Error creating business setup');
        } finally {
            setSetupLoading(false);
        }
    };

    const handleToggleLive = async (businessId) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/admin/business/toggle-live/${businessId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Update local users state
            setUsers(prevUsers => prevUsers.map(u => {
                if (u.businessData && u.businessData.id === businessId) {
                    const nextLive = !u.businessData.isLive;
                    return {
                        ...u,
                        businessData: {
                            ...u.businessData,
                            isLive: nextLive,
                            status: nextLive ? 'live' : 'draft'
                        }
                    };
                }
                return u;
            }));
        } catch (error) {
            console.error("Error toggling live status:", error);
            alert(error.response?.data?.message || 'Error toggling business status');
        }
    };

    const pendingUsers = users.filter(user => user.role !== 'admin' && !user.onboardingCompleted);

    const filteredUsers = users.filter(user => 
        user.role !== 'admin' && (
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.businessData?.businessName && user.businessData.businessName.toLowerCase().includes(searchTerm.toLowerCase()))
        )
    );

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FFFDF5]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-b-4 border-[#FFB800]"></div>
            </div>
        );
    }

    return (
        <div className={`flex h-screen font-sans overflow-hidden selection:bg-sky-500/30 transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-gray-200' : 'bg-sky-50 text-gray-800'}`}>
            
            {/* MOBILE OVERLAY */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* SIDEBAR */}
            <aside className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 w-64 border-r flex flex-col justify-between shrink-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-50 transition-all duration-300 ease-in-out ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                <div>
                    {/* Logo Section */}
                    <div className="p-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-[#FFC107] rounded-xl flex items-center justify-center text-white shadow-lg shadow-sky-500/30 shrink-0">
                                <FiShield className="text-xl fill-current" />
                            </div>
                            <div>
                                <h1 className={`font-extrabold text-[17px] leading-tight ${darkMode ? 'text-white' : 'text-gray-900'}`}>Admin Portal</h1>
                                <p className={`text-[10px] font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>BoostSite Management System</p>
                            </div>
                        </div>
                        <button className="md:hidden text-gray-500" onClick={() => setSidebarOpen(false)}>
                            <FiX className="text-2xl" />
                        </button>
                    </div>
                    
                    {/* Navigation */}
                    <nav className="px-4 space-y-1.5 mt-2">
                        <button onClick={() => setActiveTab('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'users' ? (darkMode ? 'bg-sky-900/30 text-sky-500' : 'bg-[#FFF9E6] text-[#FFC107]') : (darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800')}`}>
                            <FiUsers className="text-lg" /> Users
                        </button>
                        
                        <div className="pt-4 pb-2 px-4">
                            <p className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-gray-600' : 'text-gray-400'}`}>System</p>
                        </div>
                        
                        <button onClick={() => setActiveTab('payments')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'payments' ? (darkMode ? 'bg-sky-900/30 text-sky-500' : 'bg-[#FFF9E6] text-[#FFC107]') : (darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800')}`}>
                            <FiCreditCard className="text-lg" /> Payments
                        </button>
                        <button onClick={() => setActiveTab('onboarding')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'onboarding' ? (darkMode ? 'bg-sky-900/30 text-sky-500' : 'bg-[#FFF9E6] text-[#FFC107]') : (darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800')}`}>
                            <FiCheckCircle className="text-lg" /> Onboarding
                        </button>
                        <button onClick={() => setActiveTab('global_settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'global_settings' ? (darkMode ? 'bg-sky-900/30 text-sky-500' : 'bg-[#FFF9E6] text-[#FFC107]') : (darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800')}`}>
                            <FiSettings className="text-lg" /> Global Settings
                        </button>
                        <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${activeTab === 'settings' ? (darkMode ? 'bg-sky-900/30 text-sky-500' : 'bg-[#FFF9E6] text-[#FFC107]') : (darkMode ? 'text-gray-400 hover:bg-gray-700 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800')}`}>
                            <FiShield className="text-lg" /> Admin Security
                        </button>
                    </nav>
                </div>
                
                {/* User Profile */}
                <div className={`p-4 border-t ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-100 bg-white'}`}>
                    <div className={`flex items-center justify-between p-3 rounded-2xl border hover:shadow-md transition-all cursor-pointer ${darkMode ? 'bg-gray-900 border-gray-700 hover:border-gray-600' : 'bg-gray-50/50 border-gray-100 hover:border-gray-200'}`}>
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#FFC107] text-white flex items-center justify-center font-bold text-sm shadow-sm">
                                {adminUser?.name?.charAt(0).toUpperCase() || 'A'}
                            </div>
                            <div className="overflow-hidden max-w-[120px]">
                                <p className={`text-sm font-bold truncate ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>{adminUser?.name || 'Admin User'}</p>
                                <p className={`text-[10px] truncate ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{adminUser?.email || 'admin@boost360.com'}</p>
                            </div>
                        </div>
                        <FiChevronDown className={darkMode ? 'text-gray-500 shrink-0' : 'text-gray-400 shrink-0'} />
                    </div>
                </div>
            </aside>

            {/* MAIN CONTENT AREA */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative">
                
                {/* Background Ambient Glow */}
                <div className="absolute top-0 left-1/4 w-[800px] h-[400px] bg-[#FFC107]/5 rounded-full blur-[120px] pointer-events-none -z-10"></div>
                
                {/* TOP HEADER */}
                <header className="px-6 md:px-10 py-6 md:py-8 flex flex-col md:flex-row items-start md:items-center justify-between shrink-0 gap-4">
                    <div className="flex items-center gap-4">
                        <button 
                            onClick={() => setSidebarOpen(true)}
                            className={`md:hidden w-10 h-10 border rounded-xl flex items-center justify-center shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-300' : 'bg-white border-gray-200 text-gray-600'}`}
                        >
                            <FiMenu className="text-xl" />
                        </button>
                        <div>
                            <h2 className={`text-[24px] md:text-[28px] font-black mb-1 flex items-center gap-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                Welcome back, {adminUser?.name?.split(' ')[0] || 'Admin'}! <span></span>
                            </h2>
                            <p className={`text-xs md:text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Here's what's happening with BoostSite today.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
                        <button 
                            onClick={() => setDarkMode(!darkMode)} 
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors shadow-sm ${darkMode ? 'bg-gray-800 border-gray-700 text-sky-400' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`}
                        >
                            {darkMode ? <FiSun /> : <FiMoon />}
                        </button>
                        <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-black shadow-sm ${darkMode ? 'bg-sky-900/20 border-sky-700/30 text-sky-500' : 'bg-[#FFF9E6] border-sky-200 text-[#D99A00]'}`}>
                            <FiGlobe className="text-lg animate-pulse" /> Dynamic SEO Website
                        </div>
                        <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-black shadow-sm ${darkMode ? 'bg-blue-900/20 border-blue-700/30 text-blue-400' : 'bg-blue-50 border-blue-200 text-blue-600'}`}>
                            <FiActivity className="text-lg" /> Real-time Analytics
                        </div>
                    </div>
                </header>

                {/* SCROLLABLE CONTENT */}
                <div className="flex-1 overflow-y-auto px-10 pb-10 space-y-8 scrollbar-hide">
                    {activeTab === 'users' && (
                        <>
                            {/* STATS CARDS GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                                
                                {/* Users Stat */}
                                <div className={`rounded-[24px] p-6 shadow-sm border relative overflow-hidden group hover:shadow-md transition-shadow ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 bg-[#FFF9E6] text-[#FFC107] rounded-[14px] flex items-center justify-center text-xl transition-transform group-hover:scale-110">
                                            <FiUsers />
                                        </div>
                                        <div className="bg-green-50 text-green-600 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <FiArrowUp strokeWidth={3} /> 100%
                                        </div>
                                    </div>
                                    <h3 className={`text-3xl font-black mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats?.totalUsers || 0}</h3>
                                    <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Total Registered Users</p>
                                    <p className={`text-xs mt-1 font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>All time users registered</p>
                                    
                                    <button className="absolute bottom-6 right-6 w-8 h-8 bg-[#FFC107] text-gray-900 rounded-lg flex items-center justify-center hover:bg-[#e0a800] transition-colors z-10 shadow-md shadow-sky-500/20">
                                        <FiArrowRight />
                                    </button>
                                    <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-[#FFC107]/10 rounded-t-full rounded-bl-full rotate-45 pointer-events-none transition-transform group-hover:scale-110 duration-500"></div>
                                </div>

                                {/* Verified Stat */}
                                <div className={`rounded-[24px] p-6 shadow-sm border relative overflow-hidden group hover:shadow-md transition-shadow ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 bg-[#FFF9E6] text-[#FFC107] rounded-[14px] flex items-center justify-center text-xl transition-transform group-hover:scale-110">
                                            <FiCheckCircle />
                                        </div>
                                        <div className="bg-green-50 text-green-600 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <FiArrowUp strokeWidth={3} /> 100%
                                        </div>
                                    </div>
                                    <h3 className={`text-3xl font-black mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats?.verifiedUsers || 0}</h3>
                                    <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Verified Emails</p>
                                    <p className={`text-xs mt-1 font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Successfully verified</p>
                                    
                                    <button className="absolute bottom-6 right-6 w-8 h-8 bg-[#FFC107] text-gray-900 rounded-lg flex items-center justify-center hover:bg-[#e0a800] transition-colors z-10 shadow-md shadow-sky-500/20">
                                        <FiArrowRight />
                                    </button>
                                    <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-[#FFC107]/10 rounded-t-full rounded-bl-full rotate-45 pointer-events-none transition-transform group-hover:scale-110 duration-500"></div>
                                </div>

                                {/* Onboarded Stat */}
                                <div className={`rounded-[24px] p-6 shadow-sm border relative overflow-hidden group hover:shadow-md transition-shadow ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 bg-[#FFF9E6] text-[#FFC107] rounded-[14px] flex items-center justify-center text-xl transition-transform group-hover:scale-110">
                                            <FiStar />
                                        </div>
                                        <div className="bg-green-50 text-green-600 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <FiArrowUp strokeWidth={3} /> 100%
                                        </div>
                                    </div>
                                    <h3 className={`text-3xl font-black mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats?.onboardedUsers || 0}</h3>
                                    <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Onboarded Businesses</p>
                                    <p className={`text-xs mt-1 font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Active businesses</p>
                                    
                                    <button className="absolute bottom-6 right-6 w-8 h-8 bg-[#FFC107] text-gray-900 rounded-lg flex items-center justify-center hover:bg-[#e0a800] transition-colors z-10 shadow-md shadow-sky-500/20">
                                        <FiArrowRight />
                                    </button>
                                    <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-[#FFC107]/10 rounded-t-full rounded-bl-full rotate-45 pointer-events-none transition-transform group-hover:scale-110 duration-500"></div>
                                </div>

                                {/* Domains Stat */}
                                <div className={`rounded-[24px] p-6 shadow-sm border relative overflow-hidden group hover:shadow-md transition-shadow ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 bg-[#FFF9E6] text-[#FFC107] rounded-[14px] flex items-center justify-center text-xl transition-transform group-hover:scale-110">
                                            <FiGlobe />
                                        </div>
                                        <div className="bg-green-50 text-green-600 px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                            <FiArrowUp strokeWidth={3} /> 100%
                                        </div>
                                    </div>
                                    <h3 className={`text-3xl font-black mb-1 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{stats?.totalBusinesses || 0}</h3>
                                    <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>Total Domains Created</p>
                                    <p className={`text-xs mt-1 font-medium ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Domains configured</p>
                                    
                                    <button className="absolute bottom-6 right-6 w-8 h-8 bg-[#FFC107] text-gray-900 rounded-lg flex items-center justify-center hover:bg-[#e0a800] transition-colors z-10 shadow-md shadow-sky-500/20">
                                        <FiArrowRight />
                                    </button>
                                    <div className="absolute -bottom-16 -right-12 w-48 h-48 bg-[#FFC107]/10 rounded-t-full rounded-bl-full rotate-45 pointer-events-none transition-transform group-hover:scale-110 duration-500"></div>
                                </div>
                            </div>

                            {/* USER DIRECTORY TABLE SECTION */}
                            <div className={`rounded-[24px] border shadow-sm overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                                
                                {/* Table Header Controls */}
                                <div className={`p-6 border-b flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                                    <div>
                                        <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>User Directory</h3>
                                        <p className={`text-sm mt-1 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage and view all users registered on the platform</p>
                                    </div>
                                    <div className="flex items-center gap-4 w-full sm:w-auto">
                                        <div className="relative w-full sm:w-72">
                                            <FiSearch className={`absolute left-4 top-1/2 -translate-y-1/2 text-lg ${darkMode ? 'text-gray-400' : 'text-gray-400'}`} />
                                            <input 
                                                type="text" 
                                                placeholder="Search users by name, email..." 
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:border-[#FFC107] focus:ring-4 focus:ring-[#FFC107]/10 transition-all ${darkMode ? 'bg-gray-900 border-gray-700 text-gray-200 placeholder-gray-500' : 'bg-gray-50/50 border-gray-200 text-gray-800'}`} 
                                            />
                                        </div>
                                    </div>
                                </div>
                                
                                {/* Table Area */}
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead className={darkMode ? 'bg-gray-900/50' : 'bg-[#FFFDF5]'}>
                                            <tr>
                                                <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>User Details</th>
                                                <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Business / Domain</th>
                                                <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Role</th>
                                                <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Status</th>
                                                <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Phone</th>
                                                <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Joined</th>
                                                <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider text-center border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-50'}`}>
                                            {filteredUsers.map((user) => (
                                                <tr key={user._id} className={`transition-colors group ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-[#FFFDF5]/50'}`}>
                                                    {/* Details */}
                                                    <td className="px-8 py-5">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-10 h-10 rounded-full bg-[#FFC107] text-gray-900 flex items-center justify-center font-bold text-lg shadow-sm">
                                                                {user.name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div>
                                                                <p className={`font-bold capitalize ${darkMode ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                                                                <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Business */}
                                                    <td className="px-6 py-5">
                                                        {user.businessData ? (
                                                            <div>
                                                                 <p className={`font-bold capitalize mb-0.5 flex items-center gap-2 ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                                                    {user.businessData.businessName} 
                                                                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-100 text-blue-700 font-bold tracking-widest">{user.businessData.category || 'BUSINESS'}</span>
                                                                </p>
                                                                 <div className="flex items-center gap-2 mt-1">
                                                                     <a href={`https://${user.businessData.domainName}.boostsite.com`} target="_blank" rel="noreferrer" className={`text-[11px] font-medium hover:underline transition-colors ${darkMode ? 'text-blue-400 hover:text-blue-300' : 'text-blue-500 hover:text-blue-700'}`}>
                                                                         {user.businessData.domainName}.boostsite.com
                                                                     </a>
                                                                     <span className="text-[10px] bg-[#FFF9E6] text-[#FFC107] px-1.5 py-0.5 rounded-md font-bold whitespace-nowrap">
                                                                         {user.businessData.updatesCount || 0} Updates
                                                                     </span>
                                                                 </div>
                                                                 {/* TOGGLE LIVE BUTTON */}
                                                                 <div className="mt-2 flex items-center gap-2">
                                                                     <button 
                                                                         onClick={() => handleToggleLive(user.businessData.id)}
                                                                         className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-all flex items-center gap-1.5 shadow-sm border cursor-pointer ${
                                                                             user.businessData.isLive 
                                                                             ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                                                                             : 'bg-slate-700/10 border-slate-700/20 text-slate-400 hover:bg-slate-700/20'
                                                                         }`}
                                                                     >
                                                                         <span className={`w-1.5 h-1.5 rounded-full ${user.businessData.isLive ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></span>
                                                                         {user.businessData.isLive ? 'Live (Click to suspend)' : 'Suspended (Click to Go Live)'}
                                                                     </button>
                                                                 </div>
                                                            </div>
                                                        ) : (
                                                            <span className="text-xs italic bg-red-50 text-red-600 px-2 py-1 rounded font-bold border border-red-100">Registered Only - Setup Pending</span>
                                                        )}
                                                    </td>
                                                    
                                                    {/* Role */}
                                                    <td className="px-6 py-5">
                                                        <span className={`px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                                            user.role === 'admin' 
                                                            ? 'bg-[#FFF9E6] text-[#FFC107]' 
                                                            : (darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600')
                                                        }`}>
                                                            {user.role}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Status */}
                                                    <td className="px-6 py-5 space-y-2">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`w-2 h-2 rounded-full ${user.isVerified ? 'bg-green-500' : (darkMode ? 'bg-gray-600' : 'bg-gray-300')}`}></span>
                                                            <span className={`text-[11px] font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                                {user.isVerified ? 'Verified' : 'Unverified'}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`w-2 h-2 rounded-full ${user.onboardingCompleted ? 'bg-blue-500' : (darkMode ? 'bg-gray-600' : 'bg-gray-300')}`}></span>
                                                            <span className={`text-[11px] font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                                                                {user.onboardingCompleted ? 'Onboarded' : 'Pending'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Phone */}
                                                    <td className="px-6 py-5">
                                                        <span className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                                            {user.phone || 'N/A'}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Joined */}
                                                    <td className="px-6 py-5">
                                                        <div className={`flex flex-col text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                                            <span className={`flex items-center gap-1.5 mb-0.5 font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                                                                <FiCalendar className={darkMode ? 'text-gray-500' : 'text-gray-400'} />
                                                                {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                            </span>
                                                            <span className="text-[10px] pl-4">
                                                                {new Date(user.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    
                                                    {/* Actions */}
                                                    <td className="px-8 py-5 text-center">
                                                        <button className={`w-8 h-8 rounded-full border flex items-center justify-center transition-colors mx-auto ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700 group-hover:border-gray-500' : 'border-gray-200 text-gray-500 hover:bg-gray-50 group-hover:border-gray-300'}`}>
                                                            <FiMoreVertical />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredUsers.length === 0 && (
                                                <tr>
                                                    <td colSpan="6" className="px-6 py-16 text-center">
                                                        <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl ${darkMode ? 'bg-gray-700 text-gray-500' : 'bg-gray-50 text-gray-300'}`}>
                                                            <FiSearch />
                                                        </div>
                                                        <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>No users found</p>
                                                        <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>Try adjusting your search term.</p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                                
                                {/* Pagination Footer */}
                                <div className={`p-6 border-t flex items-center justify-between ${darkMode ? 'border-gray-700 bg-gray-800' : 'border-gray-50 bg-white'}`}>
                                    <p className={`text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                        Showing 1 to {filteredUsers.length} of {filteredUsers.length} user{filteredUsers.length !== 1 && 's'}
                                    </p>
                                    <div className="flex items-center gap-2">
                                        <button className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors shadow-sm ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                                            <FiArrowLeft />
                                        </button>
                                        <button className="w-8 h-8 rounded-lg bg-[#FFF9E6] text-[#FFC107] font-black flex items-center justify-center shadow-sm">
                                            1
                                        </button>
                                        <button className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors shadow-sm ${darkMode ? 'border-gray-600 text-gray-400 hover:bg-gray-700' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                                            <FiArrowRight />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'payments' && (
                        <div className={`rounded-[24px] border shadow-sm overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                            <div className={`p-6 border-b flex items-center justify-between ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                                <div>
                                    <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>Pending Payments</h3>
                                    <p className={`text-sm mt-1 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Verify user payment proofs and activate their plans.</p>
                                </div>
                                <div className="bg-[#FFF9E6] text-[#FFC107] px-3 py-1.5 rounded-lg text-sm font-bold">
                                    {payments.filter(p => p.status === 'pending').length} Pending
                                </div>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className={darkMode ? 'bg-gray-900/50' : 'bg-[#FFFDF5]'}>
                                        <tr>
                                            <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>User</th>
                                            <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Plan / Amount</th>
                                            <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Method / Trans ID</th>
                                            <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Proof</th>
                                            <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider text-right border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-50'}`}>
                                        {payments.map((payment) => (
                                            <tr key={payment._id} className={`transition-colors group ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-[#FFFDF5]/50'}`}>
                                                <td className="px-8 py-5">
                                                    <div>
                                                        <p className={`font-bold capitalize ${darkMode ? 'text-white' : 'text-gray-900'}`}>{payment.userName}</p>
                                                        <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{payment.userEmail}</p>
                                                        <p className={`text-[10px] font-medium mt-0.5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>📞 {payment.userPhone || 'N/A'}</p>
                                                        <p className="text-[10px] text-sky-500 font-bold mt-1 uppercase">🌐 {payment.domainName}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-black text-sky-600 bg-sky-50 px-2 py-0.5 rounded-md inline-block w-fit mb-1">{payment.planName}</span>
                                                        <span className={`font-black text-lg ${darkMode ? 'text-white' : 'text-gray-900'}`}>₹{payment.amount}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col">
                                                        <span className={`text-xs font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{payment.paymentMethod}</span>
                                                        <span className="text-[10px] text-gray-400 font-mono">{payment.transactionId}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    {payment.paymentProofImage ? (
                                                        <a href={`http://localhost:5000${payment.paymentProofImage}`} target="_blank" rel="noreferrer" className="w-12 h-12 rounded-lg border border-gray-200 overflow-hidden block hover:scale-110 transition-transform">
                                                            <img src={`http://localhost:5000${payment.paymentProofImage}`} alt="Proof" className="w-full h-full object-cover" />
                                                        </a>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Razorpay Verified</span>
                                                    )}
                                                </td>
                                                <td className="px-8 py-5 text-right space-x-2">
                                                     {payment.status === 'pending' ? (
                                                         <>
                                                             <button 
                                                                 onClick={async () => {
                                                                     if(window.confirm('Approve this payment?')) {
                                                                         const token = localStorage.getItem('token');
                                                                         await axios.put(`http://localhost:5000/api/payments/admin/approve/${payment._id}`, {}, { headers: { Authorization: `Bearer ${token}` }});
                                                                         const res = await axios.get('http://localhost:5000/api/payments/admin/all', { headers: { Authorization: `Bearer ${token}` }});
                                                                         setPayments(res.data.payments);
                                                                     }
                                                                 }}
                                                                 className="px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 shadow-sm cursor-pointer"
                                                             >
                                                                 Approve
                                                             </button>
                                                             <button 
                                                                 onClick={async () => {
                                                                     const reason = window.prompt('Reason for rejection?');
                                                                     if(reason !== null) {
                                                                         const token = localStorage.getItem('token');
                                                                         await axios.put(`http://localhost:5000/api/payments/admin/reject/${payment._id}`, { rejectionReason: reason }, { headers: { Authorization: `Bearer ${token}` }});
                                                                         const res = await axios.get('http://localhost:5000/api/payments/admin/all', { headers: { Authorization: `Bearer ${token}` }});
                                                                         setPayments(res.data.payments);
                                                                     }
                                                                 }}
                                                                 className="px-3 py-1.5 bg-red-500 text-white rounded-lg text-xs font-bold hover:bg-red-600 shadow-sm cursor-pointer"
                                                             >
                                                                 Reject
                                                             </button>
                                                         </>
                                                     ) : (
                                                         <span className={`text-[10px] font-black uppercase px-2 py-1 rounded ${payment.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                             {payment.status}
                                                         </span>
                                                     )}
                                                </td>
                                            </tr>
                                        ))}
                                        {payments.length === 0 && (
                                            <tr>
                                                <td colSpan="5" className="px-6 py-12 text-center">
                                                    <p className="text-gray-400">No payments found.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {activeTab === 'global_settings' && (
                        <div className={`max-w-4xl mx-auto rounded-[24px] border shadow-sm p-8 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                             <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
                                <div className="w-12 h-12 bg-sky-500 text-white rounded-xl flex items-center justify-center text-2xl shadow-sm">
                                    <FiSettings />
                                </div>
                                <div>
                                    <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>Global Payment Settings</h2>
                                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage the Bank/UPI details shown to users during checkout.</p>
                                </div>
                            </div>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                setSettingsLoading(true);
                                try {
                                    const token = localStorage.getItem('token');
                                    const formData = new FormData();
                                    Object.keys(globalSettings).forEach(key => {
                                        if (key !== 'qrCodeImage') formData.append(key, globalSettings[key]);
                                    });
                                    if (qrFile) formData.append('qrCodeImage', qrFile);

                                    await axios.put('http://localhost:5000/api/admin/settings', formData, {
                                        headers: { 
                                            Authorization: `Bearer ${token}`,
                                            'Content-Type': 'multipart/form-data'
                                        }
                                    });
                                    alert('Settings updated successfully!');
                                } catch (error) {
                                    console.error(error);
                                    alert('Update failed');
                                } finally {
                                    setSettingsLoading(false);
                                }
                            }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">UPI ID</label>
                                        <input type="text" value={globalSettings.upiId} onChange={e => setGlobalSettings({...globalSettings, upiId: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">Bank Name</label>
                                        <input type="text" value={globalSettings.bankName} onChange={e => setGlobalSettings({...globalSettings, bankName: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">Account Number</label>
                                        <input type="text" value={globalSettings.accountNumber} onChange={e => setGlobalSettings({...globalSettings, accountNumber: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">IFSC Code</label>
                                        <input type="text" value={globalSettings.ifscCode} onChange={e => setGlobalSettings({...globalSettings, ifscCode: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">Razorpay Key ID</label>
                                        <input type="text" value={globalSettings.razorpayKeyId} onChange={e => setGlobalSettings({...globalSettings, razorpayKeyId: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} placeholder="rzp_test_..." />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">Support Email</label>
                                        <input type="email" value={globalSettings.supportEmail} onChange={e => setGlobalSettings({...globalSettings, supportEmail: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">Support Phone</label>
                                        <input type="text" value={globalSettings.supportPhone} onChange={e => setGlobalSettings({...globalSettings, supportPhone: e.target.value})} className={`w-full px-4 py-2 rounded-xl border text-sm ${darkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50'}`} />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold mb-1 uppercase">UPI QR Code</label>
                                        <div className="flex items-center gap-4">
                                            {globalSettings.qrCodeImage && <img src={`http://localhost:5000${globalSettings.qrCodeImage}`} className="w-16 h-16 rounded border" alt="QR" />}
                                            <input type="file" onChange={e => setQrFile(e.target.files[0])} className="text-xs" />
                                        </div>
                                    </div>
                                    <div className="pt-4">
                                        <button disabled={settingsLoading} type="submit" className="w-full py-3 bg-sky-500 text-white font-black rounded-xl shadow-lg hover:bg-sky-600 transition-colors">
                                            {settingsLoading ? 'Saving...' : 'Save Settings'}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div className={`max-w-2xl mx-auto rounded-[24px] border shadow-sm p-8 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                            <div className="flex items-center gap-4 mb-8 pb-6 border-b border-gray-100 dark:border-gray-700">
                                <div className="w-12 h-12 bg-[#FFC107] text-white rounded-xl flex items-center justify-center text-2xl shadow-sm">
                                    <FiSettings />
                                </div>
                                <div>
                                    <h2 className={`text-2xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>System Settings</h2>
                                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Manage your admin preferences and security</p>
                                </div>
                            </div>
                            
                            <div className="space-y-6">
                                <div className={`p-6 rounded-2xl border flex items-center justify-between ${darkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-gray-50 border-gray-100'}`}>
                                    <div>
                                        <h3 className={`font-bold ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>Password & Security</h3>
                                        <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Update your password to keep your account secure.</p>
                                    </div>
                                    <button onClick={() => navigate('/forgot-password')} className={`px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-colors border ${darkMode ? 'bg-gray-800 border-gray-600 text-gray-200 hover:bg-gray-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>
                                        Reset Password
                                    </button>
                                </div>
                                
                                <div className={`p-6 rounded-2xl border border-red-100 flex items-center justify-between ${darkMode ? 'bg-red-900/10 border-red-900/30' : 'bg-red-50'}`}>
                                    <div>
                                        <h3 className="font-bold text-red-600">Active Session</h3>
                                        <p className={`text-sm mt-1 ${darkMode ? 'text-red-400/80' : 'text-red-500'}`}>You are currently logged in as {adminUser?.name}.</p>
                                    </div>
                                    <button onClick={handleLogout} className="px-5 py-2.5 rounded-xl text-sm font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shadow-sm shadow-red-500/20 flex items-center gap-2">
                                        <FiLogOut /> Logout
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'onboarding' && (
                        <div className={`rounded-[24px] border shadow-sm overflow-hidden flex flex-col ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
                            <div className={`p-6 border-b flex items-center justify-between ${darkMode ? 'border-gray-700' : 'border-gray-50'}`}>
                                <div>
                                    <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>Pending Onboarding</h3>
                                    <p className={`text-sm mt-1 font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Users who registered but have not completed their business setup.</p>
                                </div>
                                <div className="bg-[#FFF9E6] text-[#FFC107] px-3 py-1.5 rounded-lg text-sm font-bold">
                                    {pendingUsers.length} Pending
                                </div>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead className={darkMode ? 'bg-gray-900/50' : 'bg-[#FFFDF5]'}>
                                        <tr>
                                            <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>User</th>
                                            <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Registered Business Name</th>
                                            <th className={`px-6 py-4 text-xs font-black uppercase tracking-wider border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Category / Field</th>
                                            <th className={`px-8 py-4 text-xs font-black uppercase tracking-wider text-right border-b ${darkMode ? 'text-sky-600 border-gray-700' : 'text-sky-800/60 border-[#FFF9E6]'}`}>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-50'}`}>
                                        {pendingUsers.map((user) => (
                                            <tr key={user._id} className={`transition-colors group ${darkMode ? 'hover:bg-gray-700/30' : 'hover:bg-[#FFFDF5]/50'}`}>
                                                <td className="px-8 py-5">
                                                    <div>
                                                        <p className={`font-bold capitalize ${darkMode ? 'text-white' : 'text-gray-900'}`}>{user.name}</p>
                                                        <p className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{user.email}</p>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className={`font-bold ${user.businessName ? (darkMode ? 'text-gray-200' : 'text-gray-800') : 'text-gray-400 italic'}`}>
                                                        {user.businessName || 'Not Provided'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5">
                                                    {user.category ? (
                                                        <span className="text-[10px] px-2 py-1 rounded bg-blue-100 text-blue-700 font-bold tracking-widest uppercase">
                                                            {user.category}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-gray-400 italic">Not Provided</span>
                                                    )}
                                                </td>
                                                <td className="px-8 py-5 text-right">
                                                    <button 
                                                        onClick={() => {
                                                            setSetupUser(user);
                                                            setSetupForm({
                                                                businessName: user.businessName || '',
                                                                category: user.category || '',
                                                                domainName: user.domain || ''
                                                            });
                                                            setSetupModalOpen(true);
                                                        }}
                                                        className="px-4 py-2 bg-[#FFC107] text-gray-900 rounded-lg text-sm font-bold shadow-sm hover:bg-[#e0a800] transition-colors"
                                                    >
                                                        Complete Setup
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {pendingUsers.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="px-6 py-12 text-center">
                                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-xl ${darkMode ? 'bg-gray-700 text-green-400' : 'bg-green-50 text-green-500'}`}>
                                                        <FiCheckCircle />
                                                    </div>
                                                    <p className={`text-sm font-bold ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>All Caught Up!</p>
                                                    <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`}>There are no users waiting for onboarding setup.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* SETUP MODAL */}
            {setupModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className={`w-full max-w-md rounded-[24px] shadow-2xl overflow-hidden ${darkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white'}`}>
                        <div className={`p-6 border-b flex items-center justify-between ${darkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                            <div>
                                <h3 className={`text-xl font-black ${darkMode ? 'text-white' : 'text-gray-900'}`}>Complete User Setup</h3>
                                <p className={`text-xs font-medium mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>For {setupUser?.name} ({setupUser?.email})</p>
                            </div>
                            <button onClick={() => setSetupModalOpen(false)} className={`p-2 rounded-full hover:bg-gray-100 transition-colors ${darkMode ? 'hover:bg-gray-700 text-gray-400' : 'text-gray-500'}`}>
                                <FiX />
                            </button>
                        </div>
                        
                        <form onSubmit={handleSetupSubmit} className="p-6 space-y-4">
                            <div>
                                <label className={`block text-xs font-bold mb-1.5 uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Business Name</label>
                                <input 
                                    type="text" 
                                    required
                                    value={setupForm.businessName}
                                    onChange={(e) => setSetupForm({...setupForm, businessName: e.target.value})}
                                    className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:border-[#FFC107] focus:ring-2 focus:ring-[#FFC107]/20 transition-all ${darkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                                />
                            </div>
                            <div>
                                <label className={`block text-xs font-bold mb-1.5 uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Category / Field</label>
                                <input 
                                    type="text" 
                                    required
                                    value={setupForm.category}
                                    onChange={(e) => setSetupForm({...setupForm, category: e.target.value})}
                                    className={`w-full px-4 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:border-[#FFC107] focus:ring-2 focus:ring-[#FFC107]/20 transition-all ${darkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                                />
                            </div>
                            <div>
                                <label className={`block text-xs font-bold mb-1.5 uppercase tracking-wide ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Domain Name <span className="lowercase normal-case font-normal">(only letters/numbers)</span></label>
                                <div className="flex items-center">
                                    <input 
                                        type="text" 
                                        required
                                        value={setupForm.domainName}
                                        onChange={(e) => setSetupForm({...setupForm, domainName: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '')})}
                                        className={`w-full px-4 py-2.5 rounded-l-xl border-y border-l text-sm font-medium focus:outline-none focus:border-[#FFC107] transition-all ${darkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-gray-50 border-gray-200'}`}
                                        placeholder="mybusiness"
                                    />
                                    <span className={`px-4 py-2.5 rounded-r-xl border-y border-r border-l font-bold text-sm ${darkMode ? 'bg-gray-800 border-gray-700 text-gray-400 border-l-gray-700' : 'bg-gray-100 border-gray-200 text-gray-500 border-l-gray-300'}`}>
                                        .boostsite.com
                                    </span>
                                </div>
                            </div>
                            
                            <div className="pt-4 mt-6 border-t border-dashed border-gray-200 dark:border-gray-700">
                                <button 
                                    type="submit" 
                                    disabled={setupLoading}
                                    className="w-full py-3 bg-[#FFC107] text-gray-900 rounded-xl font-black shadow-md hover:bg-[#e0a800] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                                >
                                    {setupLoading ? (
                                        <div className="w-5 h-5 border-2 border-gray-900/30 border-t-gray-900 rounded-full animate-spin"></div>
                                    ) : (
                                        <>Create Business Profile</>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
