import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiSearch,
  FiShoppingCart,
  FiPhone,
  FiMapPin,
  FiX,
  FiArrowRight,
  FiCheck,
  FiMenu,
  FiMail,
} from "react-icons/fi";
import {
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaPinterestP,
  FaInstagram,
} from "react-icons/fa";

const SiteView = () => {
  let { domainName, page } = useParams();
  if (window.location.pathname.includes("/search/")) {
    page = "search";
  }
  const navigate = useNavigate();
  const basePath = window.location.pathname.includes("/dashboard/site")
    ? "/dashboard/site"
    : "/site";
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [addedItems, setAddedItems] = useState({});
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [inquiryStatus, setInquiryStatus] = useState({ loading: false, success: false, error: null });

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '', customerEmail: '', customerPhone: '', shippingAddress: '', transactionId: ''
  });
  const [paymentProof, setPaymentProof] = useState(null);
  const [checkoutStatus, setCheckoutStatus] = useState({ loading: false, error: null, success: false });

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setInquiryStatus({ loading: true, success: false, error: null });
    try {
      await axios.post(`http://localhost:5000/api/business/site/${domainName}/inquiry`, inquiryForm);
      setInquiryStatus({ loading: false, success: true, error: null });
      setInquiryForm({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setInquiryStatus(prev => ({ ...prev, success: false })), 5000);
    } catch (err) {
      setInquiryStatus({ loading: false, success: false, error: err.response?.data?.message || 'Failed to submit inquiry' });
    }
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!paymentProof) {
        setCheckoutStatus({ loading: false, error: "Please upload payment screenshot", success: false });
        return;
    }
    
    setCheckoutStatus({ loading: true, error: null, success: false });
    try {
        const formData = new FormData();
        formData.append("customerName", checkoutForm.customerName);
        formData.append("customerEmail", checkoutForm.customerEmail);
        formData.append("customerPhone", checkoutForm.customerPhone);
        formData.append("shippingAddress", checkoutForm.shippingAddress);
        formData.append("transactionId", checkoutForm.transactionId);
        
        const totalAmt = cartItems.reduce((total, item) => total + (Number(item.price) || 0), 0);
        formData.append("totalAmount", totalAmt);
        formData.append("items", JSON.stringify(cartItems));
        formData.append("paymentProofImage", paymentProof);

        const res = await axios.post(`http://localhost:5000/api/orders/site/${domainName}/submit`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });

        if (res.data.success) {
            setCheckoutStatus({ loading: false, error: null, success: true });
            setCartItems([]);
            setIsCartOpen(false);
            setTimeout(() => {
                setIsCheckoutOpen(false);
                setCheckoutStatus({ loading: false, error: null, success: false });
            }, 3000);
        }
    } catch (err) {
        setCheckoutStatus({ loading: false, error: err.response?.data?.message || "Failed to submit order", success: false });
    }
  };

  useEffect(() => {
    const fetchSiteData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await axios.get(
          `http://localhost:5000/api/business/site/${domainName}`,
          { headers }
        );
        setSiteData(response.data);
      } catch (err) {
        console.error("Error fetching site:", err);
        setError("Website not found or could not be loaded.");
      } finally {
        setLoading(false);
      }
    };

    fetchSiteData();
    
    // Auto-update polling every 5 seconds
    const intervalId = setInterval(fetchSiteData, 5000);
    return () => clearInterval(intervalId);
  }, [domainName]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) setScrolled(true);
      else setScrolled(false);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

 const handleSearch = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) {
    const slug = searchQuery
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-"); // space → -

    navigate(`${basePath}/${domainName}/search/${slug}`);
    setSearchQuery("");
  }
};

  const addToCart = (product) => {
    setCartItems([...cartItems, product]);
    setAddedItems({ ...addedItems, [product._id || product.name]: true });
    setIsCartOpen(true);
    setTimeout(() => {
      setAddedItems((prev) => ({
        ...prev,
        [product._id || product.name]: false,
      }));
    }, 2000);
  };

  const removeFromCart = (index) => {
    const newCart = [...cartItems];
    newCart.splice(index, 1);
    setCartItems(newCart);
  };

  const cartTotal = cartItems.reduce(
    (total, item) => total + (Number(item.price) || 0),
    0,
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium tracking-widest uppercase text-sm">
            Loading Experience...
          </p>
        </div>
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="text-center bg-white p-10 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
          <div className="text-6xl mb-4">🌐</div>
          <h2 className="text-2xl font-black text-gray-800 mb-2">
            Site Not Found
          </h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="bg-blue-600 text-white px-8 py-3 rounded-full font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-500/30"
          >
            Go to Platform Home
          </button>
        </div>
      </div>
    );
  }

  const {
    homeContent,
    aboutContent,
    productsContent,
    contactContent,
    footerContent,
    updates,
    logo,
    gallery,
    customPages
  } = siteData;

  const searchKeyword =
    page === "search"
      ? decodeURIComponent(
          window.location.pathname.split("/search/")[1].split("/")[0],
        ).replace(/-/g, " ")
      : "";
  const capitalizedKeyword = searchKeyword.replace(/\b\w/g, (l) =>
    l.toUpperCase(),
  );
  const relatedUpdate =
    page === "search"
      ? updates?.find((u) =>
          u.seoKeywords?.some(
            (kw) =>
              kw.replace(/-/g, " ").toLowerCase() ===
              searchKeyword.toLowerCase(),
          ),
        )
      : null;

  return (
    <div className="min-h-screen flex flex-col font-sans bg-slate-50 relative selection:bg-blue-600 selection:text-white overflow-x-hidden w-full">
      {/* Modern Mesh Background Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-100/40 blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-50/60 blur-[100px]"></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-slate-200/30 blur-[80px]"></div>
      </div>
      {/* FLOATING BACK TO DASHBOARD BUTTON */}
      {localStorage.getItem("token") && (
        <button
          onClick={() => navigate("/dashboard")}
          className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-14 h-14 bg-slate-900 text-white rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:scale-110 hover:bg-slate-800 transition-all cursor-pointer group border border-slate-700"
          title="Back to Dashboard"
        >
          <svg
            stroke="currentColor"
            fill="none"
            strokeWidth="2.5"
            viewBox="0 0 24 24"
            strokeLinecap="round"
            strokeLinejoin="round"
            height="24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
            className="transform group-hover:-translate-x-1 transition-transform"
          >
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
        </button>
      )}
      {/* STICKY NAVBAR - MODERN & TRANSPARENT */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${scrolled ? "bg-white/70 backdrop-blur-xl shadow-lg shadow-black/5 py-3" : "bg-transparent py-6"}`}
      >
        <div className="container mx-auto max-w-7xl px-6 flex items-center justify-between">
          {/* Logo Area */}
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => navigate(`${basePath}/${domainName}/home`)}
          >
            <div className="relative overflow-hidden">
              <img
                src={
                  logo &&
                  logo !== "https://via.placeholder.com/150x50?text=LOGO"
                    ? logo
                    : "https://via.placeholder.com/150x50?text=LOGO"
                }
                alt="Logo"
                className="h-9 md:h-11 object-contain transition-all duration-300"
              />
            </div>
          </div>

          {/* Right Side: Navigation + Actions */}
          <div className="flex items-center gap-2 md:gap-8">
            <nav className="hidden lg:flex items-center gap-8 mr-4">
              {["home", "about", "products", "updates", "gallery", "contact"].map(
                (item) => (
                  <button
                    key={item}
                    onClick={() =>
                      navigate(`${basePath}/${domainName}/${item}`)
                    }
                    className={`text-[13px] font-bold uppercase tracking-widest transition-all duration-300 relative group/link ${(!page && item === "home") || page === item 
                                        ? "text-blue-600" 
                                        : (scrolled ? "text-gray-600 hover:text-blue-600" : "text-slate-900 hover:text-blue-600")}`}
                  >
                    {item}
                    <span className={`absolute -bottom-1 left-0 w-0 h-0.5 bg-blue-600 transition-all duration-300 group-hover/link:w-full ${(!page && item === "home") || page === item ? "w-full" : ""}`}></span>
                  </button>
                ),
              )}
              {customPages && customPages.filter(p => p.isActive).length > 0 && (
                <div className="relative group/more">
                  <button className={`text-[13px] font-bold uppercase tracking-widest transition-all duration-300 flex items-center gap-1 ${scrolled ? "text-gray-600" : "text-slate-900"}`}>
                    More <span className="text-[10px]">▼</span>
                  </button>
                  <div className="absolute top-full right-0 mt-2 w-48 bg-white shadow-xl rounded-xl overflow-hidden opacity-0 invisible group-hover/more:opacity-100 group-hover/more:visible transition-all duration-300 border border-gray-100 flex flex-col py-2">
                    {customPages.filter(p => p.isActive).map(p => (
                      <button 
                        key={p._id} 
                        onClick={() => navigate(`${basePath}/${domainName}/${p.slug}`)}
                        className={`text-left px-4 py-2 text-sm font-bold text-gray-700 hover:bg-gray-50 hover:text-blue-600 transition-colors ${page === p.slug ? "text-blue-600 bg-blue-50/50" : ""}`}
                      >
                        {p.title}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </nav>

            {/* Actions: Search & Cart */}
            <div className="flex items-center gap-2 md:gap-4">
              <form
                onSubmit={handleSearch}
                className="hidden md:flex relative group"
              >
                <input
                  type="text"
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-32 lg:w-48 transition-all duration-500 border rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none ${
                    scrolled
                      ? "bg-gray-100/50 border-gray-200 focus:bg-white focus:ring-2 focus:ring-blue-400"
                      : "bg-white/50 border-gray-200/50 text-slate-900 placeholder-slate-500 focus:bg-white focus:ring-2 focus:ring-blue-400 shadow-sm"
                  }`}
                />
                <button
                  type="submit"
                  className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${scrolled ? "text-gray-400 hover:text-blue-600" : "text-slate-500 hover:text-blue-600"}`}
                >
                  <FiSearch />
                </button>
              </form>

              <button
                onClick={() => setIsCartOpen(true)}
                className={`relative p-2.5 rounded-full transition-all duration-300 ${
                  scrolled
                    ? "bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white"
                    : "bg-white text-slate-900 hover:bg-blue-600 hover:text-white shadow-sm border border-gray-100"
                }`}
              >
                <FiShoppingCart className="text-lg" />
                {cartItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-lg border-2 border-white transform scale-110">
                    {cartItems.length}
                  </span>
                )}
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className={`lg:hidden p-2.5 rounded-full transition-all duration-300 ${
                  scrolled
                    ? "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    : "bg-white text-slate-900 hover:bg-gray-100 shadow-sm border border-gray-100"
                }`}
              >
                {isMobileMenuOpen ? (
                  <FiX className="text-xl" />
                ) : (
                  <FiMenu className="text-xl" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE MENU - SLIDE DOWN FROM UNDER HEADER */}
        <div
          className={`fixed inset-0 z-30 transition-all duration-500 lg:hidden ${isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
          style={{ top: scrolled ? "68px" : "96px" }}
        >
          {/* Dark Overlay */}
          <div
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>

          {/* Menu Content */}
          <div
            className={`absolute top-0 left-0 right-0 bg-white shadow-2xl transition-all duration-500 ease-in-out transform ${isMobileMenuOpen ? "translate-y-0" : "-translate-y-full"}`}
          >
            <div className="container mx-auto px-6 py-8">
              {/* Mobile Search Bar */}
              <div className="mb-8">
                <form onSubmit={handleSearch} className="relative group">
                  <input
                    type="text"
                    placeholder="What are you looking for?"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl pl-12 pr-4 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white transition-all shadow-inner"
                  />
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl group-focus-within:text-blue-600 transition-colors" />
                  <button
                    type="submit"
                    className="absolute right-4 top-1/2 -translate-y-1/2 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold shadow-md hover:bg-blue-700 active:scale-95 transition-all"
                  >
                    Search
                  </button>
                </form>
              </div>

              <nav className="flex flex-col items-center gap-2">
                {["home", "about", "products", "updates", "gallery", "contact"].map(
                  (item, idx) => (
                    <button
                      key={item}
                      onClick={() => {
                        navigate(`${basePath}/${domainName}/${item}`);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full py-4 text-xl font-bold capitalize text-center rounded-2xl transition-all duration-300 ${
                        (!page && item === "home") || page === item
                          ? "bg-blue-50 text-blue-600 shadow-sm"
                          : "text-slate-600 hover:bg-gray-50 hover:text-slate-900"
                      }`}
                      style={{ transitionDelay: `${idx * 50}ms` }}
                    >
                      {item}
                    </button>
                  ),
                )}
                {customPages && customPages.filter(p => p.isActive).map((p, idx) => (
                    <button
                      key={p._id}
                      onClick={() => {
                        navigate(`${basePath}/${domainName}/${p.slug}`);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full py-4 text-xl font-bold capitalize text-center rounded-2xl transition-all duration-300 ${
                        page === p.slug
                          ? "bg-blue-50 text-blue-600 shadow-sm"
                          : "text-slate-600 hover:bg-gray-50 hover:text-slate-900"
                      }`}
                      style={{ transitionDelay: `${(idx + 6) * 50}ms` }}
                    >
                      {p.title}
                    </button>
                ))}
              </nav>

              <div className="mt-8 pt-8 border-t border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center hover:scale-110 transition-transform cursor-pointer">
                      <FiPhone size={18} />
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">
                        Call Us
                      </p>
                      <p className="font-bold text-slate-900">
                        {footerContent?.phone || "+910000000000"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigate(`${basePath}/${domainName}/contact`);
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-8 py-3 bg-blue-600 text-white rounded-full font-bold shadow-lg shadow-blue-500/30 active:scale-95 transition-all"
                  >
                    Request Quote
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col pt-24 pb-12">
        {/* HERO SECTION (HOME OR SEARCH) */}
        {(!page || page === "home" || page === "search") && (
          <section className="relative min-h-[85vh] flex items-center justify-center px-6 overflow-hidden">
            {homeContent?.image ? (
              <img
                src={homeContent.image}
                alt="Hero Background"
                className="absolute inset-0 w-full h-full object-cover z-0 scale-105 animate-slow-zoom"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 z-0"></div>
            )}
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[2px] z-0"></div>

            <div className="relative z-10 text-center max-w-4xl mx-auto flex flex-col items-center">
              <h1 className="text-5xl md:text-8xl font-black text-white mb-8 leading-[1.1] tracking-tight drop-shadow-2xl capitalize">
                {page === "search"
                  ? capitalizedKeyword
                  : homeContent?.title || "Empowering Your Business"}
              </h1>

              <div className="flex flex-col sm:flex-row gap-6">
                <button
                  onClick={() => navigate(`${basePath}/${domainName}/products`)}
                  className="px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-full shadow-[0_0_40px_rgba(37,99,235,0.4)] transition-all flex items-center justify-center gap-2 group"
                >
                  Explore Products <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => navigate(`${basePath}/${domainName}/contact`)}
                  className="px-10 py-5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-full transition-all"
                >
                  Contact Us
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SINGLE UPDATE VIEW */}
        {page === "update" && (
          <section className="bg-white min-h-[85vh]">
            {(() => {
              let updateToRender = null;
              if (page === "search") {
                updateToRender = relatedUpdate;
              } else {
                const updateId = window.location.pathname.split("/").pop();
                updateToRender = updates?.find((u) => u._id === updateId);
              }

              if (!updateToRender) {
                return (
                  <div className="text-center py-24 text-gray-500">
                    Update not found for this link.
                    <br />
                    <button
                      onClick={() => navigate(`${basePath}/${domainName}/home`)}
                      className="mt-4 text-[#10b981] hover:underline"
                    >
                      Return to Home
                    </button>
                  </div>
                );
              }

              const titleToUse =
                page === "search" ? capitalizedKeyword : updateToRender.title;

              return (
                <>
                  {/* Premium Hero Section */}
                  <div className="relative pt-32 pb-48 text-center overflow-hidden flex items-center justify-center min-h-[60vh]">
                    {updateToRender.image ? (
                      <>
                        <div className="absolute inset-0 bg-slate-900/50 z-10"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-slate-900/60 z-10"></div>
                        <img 
                          src={updateToRender.image} 
                          alt={updateToRender.title} 
                          className="absolute inset-0 w-full h-full object-cover z-0 scale-105 animate-[pulse_20s_ease-in-out_infinite]"
                        />
                      </>
                    ) : (
                      <>
                        <div className="absolute inset-0 bg-slate-900 z-0"></div>
                        <div className="absolute inset-0 z-0 opacity-40">
                          <div className="absolute top-[-50%] left-[-10%] w-[50%] h-[150%] bg-blue-500/30 blur-[120px] rounded-full rotate-45"></div>
                          <div className="absolute bottom-[-50%] right-[-10%] w-[50%] h-[150%] bg-purple-500/20 blur-[120px] rounded-full"></div>
                        </div>
                      </>
                    )}

                    <div className="relative z-20 container mx-auto px-6">
                      <div className="inline-block bg-white/10 text-white font-bold tracking-widest uppercase text-xs px-5 py-2 rounded-full mb-8 backdrop-blur-md border border-white/20 shadow-xl">
                        {new Date(updateToRender.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
                      </div>
                      <h1 className="text-4xl md:text-5xl lg:text-7xl font-black text-white mb-10 leading-[1.1] max-w-5xl mx-auto drop-shadow-2xl">
                        {titleToUse}
                      </h1>
                      <div className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center justify-center gap-4">
                        <button
                          className="hover:text-white transition-colors flex items-center gap-2"
                          onClick={() => navigate(`${basePath}/${domainName}/home`)}
                        >
                          Home
                        </button>
                        <span className="text-slate-500 opacity-50">•</span>
                        <button
                          className="hover:text-white transition-colors flex items-center gap-2"
                          onClick={() => navigate(`${basePath}/${domainName}/updates`)}
                        >
                          All Updates
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Content Box Overlapping Hero */}
                  <div className="container mx-auto max-w-4xl px-6 relative z-30 -mt-32 mb-32">
                    <div className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_rgba(0,0,0,0.08)] p-8 md:p-14 lg:p-20 border border-slate-100">
                        
                        <div className="prose prose-lg md:prose-xl max-w-none text-slate-600 leading-[1.8] whitespace-pre-wrap font-medium">
                          {updateToRender.description}
                        </div>
                        
                        {/* Tags Section */}
                        {updateToRender.seoKeywords && updateToRender.seoKeywords.length > 0 && (
                          <div className="mt-20 pt-12 border-t border-slate-100">
                            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                              <span className="w-8 h-px bg-slate-300"></span> Related Tags
                            </h4>
                            <div className="flex flex-wrap gap-3">
                              {updateToRender.seoKeywords.map((kw, idx) => (
                                  <button
                                    key={idx}
                                    className="bg-slate-50 hover:bg-slate-900 text-slate-600 hover:text-white border border-slate-200 hover:border-slate-900 px-5 py-2.5 rounded-full text-sm font-bold transition-all duration-300 shadow-sm"
                                    onClick={() =>
                                      navigate(`${basePath}/${domainName}/search/${kw.toLowerCase().trim().replace(/\s+/g, "-")}`)
                                    }
                                  >
                                    #{kw.replace(/-/g, " ")}
                                  </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Share Section */}
                        <div className="mt-16 pt-10 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6 bg-slate-50 -mx-8 md:-mx-14 lg:-mx-20 -mb-8 md:-mb-14 lg:-mb-20 px-8 md:px-14 lg:px-20 py-10 rounded-b-[2.5rem]">
                          <span className="text-sm font-black text-slate-800 uppercase tracking-widest">
                            Share this update
                          </span>
                          <div className="flex items-center gap-4">
                            <button
                              className="w-12 h-12 rounded-full bg-white hover:bg-[#1877F2] hover:text-white text-slate-600 flex items-center justify-center transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
                              onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, "_blank")}
                            >
                              <FaFacebookF size={18} />
                            </button>
                            <button
                              className="w-12 h-12 rounded-full bg-white hover:bg-[#1DA1F2] hover:text-white text-slate-600 flex items-center justify-center transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
                              onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(updateToRender.title)}`, "_blank")}
                            >
                              <FaTwitter size={18} />
                            </button>
                            <button
                              className="w-12 h-12 rounded-full bg-white hover:bg-[#0A66C2] hover:text-white text-slate-600 flex items-center justify-center transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
                              onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, "_blank")}
                            >
                              <FaLinkedinIn size={18} />
                            </button>
                            <button
                              className="w-12 h-12 rounded-full bg-white hover:bg-[#E60023] hover:text-white text-slate-600 flex items-center justify-center transition-all shadow-md hover:shadow-lg hover:-translate-y-1"
                              onClick={() => window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(updateToRender.image || "")}&description=${encodeURIComponent(updateToRender.title)}`, "_blank")}
                            >
                              <FaPinterestP size={18} />
                            </button>
                          </div>
                        </div>
                    </div>
                  </div>
                </>
              );
            })()}
          </section>
        )}

        {/* ABOUT SECTION */}
        {(!page ||
          page === "home" ||
          page === "about" ||
          page === "search") && (
          <section className="py-24 px-6 bg-white/40 backdrop-blur-[2px] relative border-y border-white/20">
            <div className="container mx-auto max-w-7xl flex flex-col lg:flex-row items-center gap-16">
              <div className="w-full lg:w-1/2 relative">
                <div className="absolute -inset-4 bg-blue-600/5 rounded-[3rem] -z-10 blur-2xl"></div>
                <div className="rounded-3xl overflow-hidden shadow-2xl bg-white/80 backdrop-blur-md p-1 border border-white/50 aspect-square">
                  {aboutContent?.image ? (
                    <img
                      src={aboutContent.image}
                      alt="About Us"
                      className="w-full h-full object-cover rounded-[1.4rem]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">
                      No Image
                    </div>
                  )}
                </div>
              </div>
              <div className="w-full lg:w-1/2">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-[2px] bg-blue-600"></div>
                    <h4 className="text-blue-600 font-bold tracking-widest uppercase text-sm">Our Story</h4>
                </div>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                  {aboutContent?.title || "About Us"}
                </h2>
                <p className="text-lg text-slate-600 leading-relaxed mb-8">
                  {aboutContent?.description ||
                    "Add your detailed business description here to help customers understand who you are and what you stand for."}
                </p>
                <div className="grid grid-cols-2 gap-8">
                  <div className="border-l-4 border-blue-600 pl-6">
                    <h4 className="text-3xl font-black text-slate-900">100%</h4>
                    <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">Commitment</p>
                  </div>
                  <div className="border-l-4 border-slate-900 pl-6">
                    <h4 className="text-3xl font-black text-slate-900">24/7</h4>
                    <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">Support</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* PRODUCTS SECTION */}
        {(!page ||
          page === "home" ||
          page === "products" ||
          page === "search") && (
          <section className="py-24 px-6 bg-slate-900/[0.02] border-t border-slate-100 relative">
            <div className="container mx-auto max-w-7xl">
              <div className="text-center max-w-3xl mx-auto mb-16">
                <h4 className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-3">
                  Premium Selection
                </h4>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                  {productsContent?.title || "Our Collections"}
                </h2>
                <p className="text-lg text-slate-600 leading-relaxed">
                  {productsContent?.description ||
                    "Explore our exclusive range of high-quality products built to exceed your expectations."}
                </p>
              </div>

              {/* Product Section Cover Image */}
              {productsContent?.image && (
                <div className="w-full h-[300px] md:h-[450px] rounded-[2.5rem] md:rounded-[4rem] overflow-hidden mb-20 shadow-2xl relative group">
                   <img 
                     src={productsContent.image} 
                     alt="Products Banner" 
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[3s] ease-out" 
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent opacity-60"></div>
                </div>
              )}

              {productsContent?.productsList &&
              productsContent.productsList.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                  {productsContent.productsList.map((product, idx) => (
                    <div
                      key={idx}
                      className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.03)] border border-white/80 hover:shadow-[0_30px_60px_rgba(37,99,235,0.1)] hover:-translate-y-2 transition-all duration-500 group flex flex-col h-full"
                    >
                      <div className="rounded-3xl overflow-hidden bg-slate-50 mb-6 aspect-[4/3] relative">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-300">
                            No Image
                          </div>
                        )}
                        <div className="absolute top-4 right-4 bg-slate-900 text-white px-4 py-2 rounded-full font-black shadow-xl">
                          ₹{product.price || "0.00"}
                        </div>
                      </div>
                      <div className="flex-grow flex flex-col justify-between">
                        <div>
                          <h3 className="text-2xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                            {product.name || "Unnamed Product"}
                          </h3>
                          <p className="text-slate-500 text-sm mb-8 leading-relaxed line-clamp-3">
                            {product.description || "No description available."}
                          </p>
                        </div>
                        <button
                          onClick={() => addToCart(product)}
                          className={`w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all duration-300 ${addedItems[product._id || product.name] ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-slate-900 text-white hover:bg-blue-600 shadow-xl hover:shadow-blue-600/20"}`}
                        >
                          {addedItems[product._id || product.name] ? (
                            <>
                              <FiCheck size={18} /> Added
                            </>
                          ) : (
                            <>
                              <FiShoppingCart size={18} /> Add to Cart
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    🛍️
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    No Products Yet
                  </h3>
                  <p className="text-gray-500">
                    Products will appear here once they are added from the
                    dashboard.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* UPDATES SECTION */}
        {(!page ||
          page === "home" ||
          page === "updates" ||
          page === "search") && (
          <section className="py-24 px-6 bg-white/40 backdrop-blur-sm border-t border-slate-100 relative">
            <div className="container mx-auto max-w-7xl">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-black text-slate-900 inline-block border-b-4 border-blue-600 pb-2">
                  Latest Updates
                </h2>
              </div>

              {updates && updates.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {updates.map((update, index) => {
                    const gradients = [
                      "from-blue-600 to-indigo-600",
                      "from-emerald-500 to-teal-600",
                      "from-rose-500 to-orange-500",
                      "from-purple-600 to-fuchsia-600",
                      "from-sky-500 to-blue-600"
                    ];
                    const gradient = gradients[index % gradients.length];
                    
                    return (
                    <div
                      key={update._id}
                      className="group flex flex-col bg-white rounded-[2rem] border border-gray-100 shadow-[0_5px_20px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(37,99,235,0.08)] transition-all duration-500 overflow-hidden transform hover:-translate-y-2"
                    >
                      {/* Image or Gradient Banner */}
                      <div className={`w-full h-64 relative overflow-hidden ${!update.image ? 'bg-gradient-to-br ' + gradient : 'bg-slate-100'}`}>
                        {update.image ? (
                          <img
                            src={update.image}
                            alt={update.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center">
                            <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md group-hover:scale-110 transition-transform duration-700">
                                <span className="text-white text-4xl opacity-80">📰</span>
                            </div>
                          </div>
                        )}
                        
                        {/* Overlay Gradient for Text readability */}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60"></div>
                        
                        {/* Date Badge */}
                        <div className="absolute top-5 right-5 bg-white/90 backdrop-blur-md text-slate-800 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full shadow-lg">
                           {new Date(update.date).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      </div>
                      
                      {/* Content */}
                      <div className="p-8 flex flex-col flex-grow relative bg-white">
                        <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-gray-100 to-transparent"></div>
                        
                        <h3 className="text-xl md:text-2xl font-black text-slate-900 mb-4 group-hover:text-blue-600 transition-colors leading-tight line-clamp-2">
                          {update.title}
                        </h3>
                        <p className="text-slate-500 mb-8 line-clamp-3 leading-relaxed text-sm flex-grow">
                          {update.description || "Click to read more about this update and see the full details..."}
                        </p>
                        
                        <button
                          onClick={() =>
                            navigate(
                              `${basePath}/${domainName}/update/${update._id}`,
                            )
                          }
                          className="mt-auto w-full flex items-center justify-between group/btn text-xs font-bold uppercase tracking-widest text-slate-900 hover:text-blue-600 transition-colors"
                        >
                          Read Full Update
                          <div className="w-12 h-12 rounded-full bg-slate-50 group-hover/btn:bg-blue-50 flex items-center justify-center transition-colors border border-gray-100 group-hover/btn:border-blue-100">
                            <FiArrowRight className="text-lg group-hover/btn:translate-x-1 group-hover/btn:text-blue-600 transition-transform" />
                          </div>
                        </button>
                      </div>
                    </div>
                  )})}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm">
                  <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">
                    📰
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    No Updates Yet
                  </h3>
                  <p className="text-gray-500">
                    Latest news and announcements will appear here.
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* GALLERY SECTION */}
        {(!page || page === "gallery") && (
          <section className="py-24 px-6 bg-slate-50 relative">
            <div className="container mx-auto max-w-7xl">
              <div className="text-center mb-16">
                <h4 className="text-blue-600 font-bold tracking-widest uppercase text-sm mb-3">
                  Visual Showcase
                </h4>
                <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                  Our Gallery
                </h2>
              </div>
              
              {gallery && gallery.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-[250px]">
                  {gallery.map((img, index) => {
                    // Create a dynamic masonry effect based on index
                    let spanClass = "col-span-1 row-span-1";
                    if (index % 5 === 0) spanClass = "md:col-span-2 md:row-span-2";
                    else if (index % 4 === 0) spanClass = "md:col-span-2 row-span-1";
                    else if (index % 3 === 0) spanClass = "col-span-1 md:row-span-2";
                    
                    return (
                      <div 
                        key={img._id} 
                        className={`rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 group bg-slate-100 relative ${spanClass}`}
                      >
                          <img 
                            src={img.url} 
                            alt={img.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out" 
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-8">
                              <h3 className="text-white font-black text-xl md:text-2xl transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                {img.title || 'Gallery Highlight'}
                              </h3>
                              <div className="w-12 h-1 bg-blue-500 mt-3 transform scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500 delay-100"></div>
                          </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-24 bg-white rounded-[3rem] border border-gray-100 shadow-sm max-w-2xl mx-auto">
                  <div className="w-24 h-24 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                    🖼️
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Awaiting Masterpieces</h3>
                  <p className="text-gray-500">Your visual gallery will appear here once you upload images.</p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* CUSTOM PAGES SECTION */}
        {customPages && customPages.find(p => p.slug === page && p.isActive) && (
          (() => {
            const activePage = customPages.find(p => p.slug === page && p.isActive);
            return (
              <section className="py-24 px-6 bg-white min-h-[70vh]">
                <div className="container mx-auto max-w-4xl">
                  {activePage.image && (
                    <div className="w-full aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-lg">
                      <img src={activePage.image} alt={activePage.title} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                      {activePage.title}
                    </h1>
                    <div className="w-24 h-1 bg-blue-600 mx-auto rounded-full"></div>
                  </div>
                  <div className="prose prose-lg max-w-none text-slate-600 leading-relaxed prose-headings:text-slate-900 prose-a:text-blue-600 whitespace-pre-wrap">
                    {activePage.content}
                  </div>
                </div>
              </section>
            );
          })()
        )}

        {/* CONTACT SECTION */}
        {(!page ||
          page === "home" ||
          page === "contact" ||
          page === "search") && (
          <section className="py-24 px-6 bg-slate-950 text-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
              <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-600/10 blur-[120px]"></div>
              <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-blue-400/5 blur-[120px]"></div>
            </div>

            <div className="container mx-auto max-w-7xl relative z-10">
              <div className="flex flex-col lg:flex-row gap-20">
                <div className="w-full lg:w-1/3">
                  <h4 className="text-blue-500 font-bold tracking-widest uppercase text-sm mb-4">
                    Connect With Us
                  </h4>
                  <h2 className="text-5xl md:text-6xl font-black mb-8 leading-tight">
                    {contactContent?.title || "Let's Talk"}
                  </h2>
                  <p className="text-slate-400 text-lg mb-12 leading-relaxed">
                    {contactContent?.description ||
                      "Have a question or want to work together? Fill out the form or reach out directly."}
                  </p>

                  <div className="space-y-8">
                    <div className="flex items-center gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                        <FiMapPin />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-black uppercase tracking-widest mb-1">
                          Our Office
                        </p>
                        <p className="font-bold text-white text-lg">
                          {footerContent?.address || "Global HQ, India"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6 group">
                      <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-2xl text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                        <FiPhone />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 font-black uppercase tracking-widest mb-1">
                          Direct Line
                        </p>
                        <p className="font-bold text-white text-lg">
                          {footerContent?.phone || "+910000000000"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Small Map */}
                  {contactContent?.mapUrl && (
                    <div className="mt-12 rounded-3xl overflow-hidden shadow-xl border border-white/10 h-48 relative group">
                      <iframe
                        src={contactContent.mapUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen=""
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Google Maps Location"
                        className="grayscale group-hover:grayscale-0 transition-all duration-500"
                      ></iframe>
                    </div>
                  )}
                  

                  {/* Business Email Display below map */}
                  {(footerContent?.footerEmail || footerContent?.email) && (
                    <div className="mt-10 p-6 rounded-[2rem] bg-white/5 border border-white/10 flex items-center gap-6 group hover:bg-white/10 transition-all duration-300">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500 flex items-center justify-center text-xl text-white shadow-lg shadow-blue-500/20 group-hover:scale-110 transition-transform">
                        <FiMail />
                      </div>
                      <div className="flex flex-col">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">
                          Official Email
                        </p>
                        <p className="text-white font-bold text-lg break-all">
                          {footerContent.footerEmail || footerContent.email}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                

                <div className="w-full lg:w-2/3">
                  <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-[2.5rem] h-full shadow-2xl relative overflow-hidden">
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-600/10 rounded-full blur-2xl -ml-10 -mb-10 pointer-events-none"></div>
                    
                    <h3 className="text-3xl font-black text-white mb-2 relative z-10">Send us a Message</h3>
                    <p className="text-slate-400 mb-8 relative z-10">We'll get back to you as soon as possible.</p>
                    
                    {inquiryStatus.success ? (
                        <div className="bg-green-500/20 border border-green-500/30 text-green-400 p-6 rounded-2xl flex flex-col items-center justify-center h-64 text-center relative z-10">
                            <FiCheck className="text-5xl mb-4" />
                            <h4 className="text-xl font-bold mb-2">Message Sent!</h4>
                            <p>Thank you for reaching out. We will contact you shortly.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleInquirySubmit} className="space-y-6 relative z-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Your Name *</label>
                                    <input 
                                        type="text" 
                                        required
                                        value={inquiryForm.name}
                                        onChange={(e) => setInquiryForm({...inquiryForm, name: e.target.value})}
                                        className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-5 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                                        placeholder="John Doe"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address *</label>
                                    <input 
                                        type="email" 
                                        required
                                        value={inquiryForm.email}
                                        onChange={(e) => setInquiryForm({...inquiryForm, email: e.target.value})}
                                        className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-5 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                                        placeholder="john@example.com"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Phone Number (Optional)</label>
                                <input 
                                    type="tel" 
                                    value={inquiryForm.phone}
                                    onChange={(e) => setInquiryForm({...inquiryForm, phone: e.target.value})}
                                    className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-5 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
                                    placeholder="+91 00000 00000"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Your Message *</label>
                                <textarea 
                                    required
                                    value={inquiryForm.message}
                                    onChange={(e) => setInquiryForm({...inquiryForm, message: e.target.value})}
                                    rows="4"
                                    className="w-full bg-slate-900/50 border border-white/10 text-white rounded-xl px-5 py-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600 resize-none"
                                    placeholder="How can we help you?"
                                ></textarea>
                            </div>

                            {inquiryStatus.error && (
                                <p className="text-red-400 text-sm font-medium">{inquiryStatus.error}</p>
                            )}

                            <button 
                                type="submit" 
                                disabled={inquiryStatus.loading}
                                className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2 ${inquiryStatus.loading ? 'bg-blue-600/50 text-white cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-500/30'}`}
                            >
                                {inquiryStatus.loading ? 'Sending...' : 'Send Message'} <FiArrowRight />
                            </button>
                        </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-slate-950 text-gray-400 py-16 border-t border-slate-800">
        <div className="container mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="md:col-span-1">
            <img
              src={
                logo && logo !== "https://via.placeholder.com/150x50?text=LOGO"
                  ? logo
                  : "https://via.placeholder.com/150x50?text=LOGO"
              }
              alt="Logo"
              className="h-10 object-contain mb-8 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500"
            />
            <p className="text-sm leading-relaxed mb-8 text-slate-500">
              Empowering businesses with cutting-edge digital solutions and premium quality products.
            </p>
            <div className="flex gap-4">
              {footerContent?.facebook && (
                <a
                  href={footerContent.facebook}
                  className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
                >
                  <FaFacebookF />
                </a>
              )}
              {footerContent?.twitter && (
                <a
                  href={footerContent.twitter}
                  className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
                >
                  <FaTwitter />
                </a>
              )}
              {footerContent?.linkedin && (
                <a
                  href={footerContent.linkedin}
                  className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
                >
                  <FaLinkedinIn />
                </a>
              )}
              {footerContent?.instagram && (
                <a
                  href={footerContent.instagram}
                  className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
                >
                  <FaInstagram />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-xs">
              Platform
            </h4>
            <ul className="space-y-4">
              {footerContent?.quickLinks && footerContent.quickLinks.length > 0
                ? footerContent.quickLinks.map((link, idx) => (
                    <li key={idx}>
                      <a
                        href={link.url}
                        className="hover:text-blue-500 transition-colors text-sm font-medium"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))
                : [
                    "Home",
                    "About Us",
                    "Services",
                    "Products",
                    "Contact Us",
                  ].map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="hover:text-blue-500 transition-colors text-sm font-medium"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-xs">
              Services
            </h4>
            <ul className="space-y-4">
              {footerContent?.ourServices &&
              footerContent.ourServices.length > 0
                ? footerContent.ourServices.map((link, idx) => (
                    <li key={idx}>
                      <a
                        href={link.url}
                        className="hover:text-blue-500 transition-colors text-sm font-medium"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))
                : ["Consulting", "Development", "Design"].map((l) => (
                    <li key={l}>
                      <a
                        href="#"
                        className="hover:text-blue-500 transition-colors text-sm font-medium"
                      >
                        {l}
                      </a>
                    </li>
                  ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-black mb-8 uppercase tracking-widest text-xs">
              Contact
            </h4>
            <ul className="space-y-6">
              <li className="flex gap-4 items-start">
                <FiMapPin className="mt-1 text-blue-500 shrink-0" />
                <span className="text-sm leading-relaxed">
                  {footerContent?.address || "Global HQ, India"}
                </span>
              </li>
              <li className="flex gap-4 items-center">
                <FiPhone className="text-blue-500 shrink-0" />
                <span className="text-sm font-bold">
                  {footerContent?.phone || "+910000000000"}
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto max-w-7xl px-6 mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-sm font-medium">
            © {new Date().getFullYear()} {siteData.businessName}. Crafted for Excellence.
          </p>
          <p className="text-sm text-slate-600 font-medium">
            Powered by <span className="text-blue-500 font-bold">BoostSite Systems</span>
          </p>
        </div>
      </footer>

      {/* SLIDING CART SIDEBAR */}
      <div
        className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 ${isCartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
        onClick={() => setIsCartOpen(false)}
      ></div>

      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isCartOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
          <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
            <FiShoppingCart /> Your Cart
            <span className="bg-rose-100 text-rose-600 text-sm py-1 px-3 rounded-full">
              {cartItems.length} items
            </span>
          </h2>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
          >
            <FiX className="text-2xl" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-24 h-24 bg-sky-50 rounded-full flex items-center justify-center text-sky-300 text-4xl mb-4">
                <FiShoppingCart />
              </div>
              <h3 className="text-xl font-bold text-gray-800">
                Your cart is empty
              </h3>
              <p className="text-gray-500 max-w-[250px]">
                Looks like you haven't added any products to your cart yet.
              </p>
              <button
                onClick={() => {
                  setIsCartOpen(false);
                  navigate(`${basePath}/${domainName}/products`);
                }}
                className="mt-4 px-6 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item, index) => (
                <div
                  key={index}
                  className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 relative group"
                >
                  <div className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">
                        No Img
                      </div>
                    )}
                  </div>
                  <div className="flex-1 pr-8">
                    <h4 className="font-bold text-gray-900 mb-1">
                      {item.name || "Unnamed Product"}
                    </h4>
                    <p className="text-blue-600 font-black">
                      ₹{item.price || "0.00"}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(index)}
                    className="absolute top-4 right-4 p-2 text-gray-300 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <FiX />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-500 font-medium">Subtotal</span>
              <span className="text-3xl font-black text-gray-900">
                ₹{cartTotal.toFixed(2)}
              </span>
            </div>
            <button onClick={() => { setIsCartOpen(false); setIsCheckoutOpen(true); }} className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
              Proceed to Checkout <FiArrowRight />
            </button>
          </div>
        )}
      </div>
      {/* CHECKOUT MODAL */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCheckoutOpen(false)}></div>
          <div className="bg-white w-full max-w-4xl rounded-[32px] shadow-2xl relative z-10 max-h-[90vh] overflow-hidden flex flex-col md:flex-row">
            
            <button onClick={() => setIsCheckoutOpen(false)} className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full z-20 transition-colors">
                <FiX />
            </button>

            {/* Left Side: Store Payment Info */}
            <div className="w-full md:w-5/12 bg-slate-50 p-8 border-b md:border-b-0 md:border-r border-gray-100 flex flex-col items-center justify-center text-center">
                <h3 className="text-xl font-black text-gray-900 mb-2">Scan & Pay</h3>
                <p className="text-sm text-gray-500 mb-8">Scan the QR code below to pay securely via any UPI app.</p>
                
                {siteData?.storeSettings?.qrCodeImage ? (
                    <div className="p-4 bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 w-48 h-48">
                        <img src={`http://localhost:5000${siteData.storeSettings.qrCodeImage}`} alt="Store QR Code" className="w-full h-full object-contain" />
                    </div>
                ) : (
                    <div className="w-48 h-48 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 text-sm mb-6 border-2 border-dashed border-gray-200">
                        No QR Code
                    </div>
                )}

                {siteData?.storeSettings?.upiId && (
                    <div className="bg-white px-4 py-2 rounded-lg border border-gray-100 mb-4 w-full text-left">
                        <p className="text-[10px] font-bold uppercase text-gray-400">UPI ID</p>
                        <p className="font-mono text-sm text-gray-800">{siteData.storeSettings.upiId}</p>
                    </div>
                )}
                
                <div className="mt-auto pt-6 w-full text-center border-t border-gray-200">
                    <p className="text-sm text-gray-500">Amount to pay</p>
                    <p className="text-3xl font-black text-sky-600">₹{cartTotal.toFixed(2)}</p>
                </div>
            </div>

            {/* Right Side: Customer Form */}
            <div className="w-full md:w-7/12 p-8 overflow-y-auto max-h-[60vh] md:max-h-none">
                {checkoutStatus.success ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 text-4xl mb-6">
                            <FiCheck />
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 mb-2">Order Submitted!</h3>
                        <p className="text-gray-500">Your order and payment proof have been sent to the store. You will be contacted soon.</p>
                    </div>
                ) : (
                    <form onSubmit={handleCheckoutSubmit} className="space-y-5">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 mb-1">Your Details</h3>
                            <p className="text-xs text-gray-500 mb-4">Where should we deliver your order?</p>
                        </div>

                        {checkoutStatus.error && (
                            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-sm font-medium">
                                {checkoutStatus.error}
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                                <input type="text" required value={checkoutForm.customerName} onChange={e => setCheckoutForm({...checkoutForm, customerName: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
                                <input type="tel" required value={checkoutForm.customerPhone} onChange={e => setCheckoutForm({...checkoutForm, customerPhone: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                            <input type="email" required value={checkoutForm.customerEmail} onChange={e => setCheckoutForm({...checkoutForm, customerEmail: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none" />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1">Shipping Address</label>
                            <textarea required rows="2" value={checkoutForm.shippingAddress} onChange={e => setCheckoutForm({...checkoutForm, shippingAddress: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none"></textarea>
                        </div>

                        <div className="pt-4 border-t border-gray-100">
                            <h3 className="text-sm font-bold text-gray-900 mb-3">Payment Verification</h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">Transaction ID / UTR</label>
                                    <input type="text" required placeholder="e.g. 123456789012" value={checkoutForm.transactionId} onChange={e => setCheckoutForm({...checkoutForm, transactionId: e.target.value})} className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-sky-500 outline-none" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1">Upload Payment Screenshot</label>
                                    <input type="file" required accept="image/*" onChange={e => setPaymentProof(e.target.files[0])} className="w-full p-2 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-bold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100 cursor-pointer" />
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={checkoutStatus.loading} className="w-full py-3 mt-4 bg-gray-900 hover:bg-black text-white rounded-xl font-bold transition-all disabled:opacity-50">
                            {checkoutStatus.loading ? 'Submitting Order...' : 'Confirm Order'}
                        </button>
                    </form>
                )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default SiteView;
