import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FiSearch, FiShoppingCart, FiPhone, FiMapPin, FiX, FiArrowRight, FiCheck } from 'react-icons/fi';
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaPinterestP, FaInstagram } from 'react-icons/fa';

const SiteView = () => {
    let { domainName, page } = useParams();
    if (window.location.pathname.includes('/search/')) {
        page = 'search';
    }
    const navigate = useNavigate();
    const basePath = window.location.pathname.includes('/dashboard/site') ? '/dashboard/site' : '/site';
    const [siteData, setSiteData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [cartItems, setCartItems] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [addedItems, setAddedItems] = useState({});

    useEffect(() => {
        const fetchSiteData = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/business/site/${domainName}`);
                setSiteData(response.data);
            } catch (err) {
                console.error("Error fetching site:", err);
                setError("Website not found or could not be loaded.");
            } finally {
                setLoading(false);
            }
        };

        fetchSiteData();
    }, [domainName]);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 50) setScrolled(true);
            else setScrolled(false);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`${basePath}/${domainName}/search/${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
        }
    };

    const addToCart = (product) => {
        setCartItems([...cartItems, product]);
        setAddedItems({...addedItems, [product._id || product.name]: true});
        setIsCartOpen(true);
        setTimeout(() => {
            setAddedItems(prev => ({...prev, [product._id || product.name]: false}));
        }, 2000);
    };

    const removeFromCart = (index) => {
        const newCart = [...cartItems];
        newCart.splice(index, 1);
        setCartItems(newCart);
    };

    const cartTotal = cartItems.reduce((total, item) => total + (Number(item.price) || 0), 0);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium tracking-widest uppercase text-sm">Loading Experience...</p>
                </div>
            </div>
        );
    }

    if (error || !siteData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="text-center bg-white p-10 rounded-3xl shadow-xl max-w-md w-full border border-gray-100">
                    <div className="text-6xl mb-4">🌐</div>
                    <h2 className="text-2xl font-black text-gray-800 mb-2">Site Not Found</h2>
                    <p className="text-gray-500 mb-6">{error}</p>
                    <button onClick={() => navigate('/')} className="bg-sky-500 text-white px-8 py-3 rounded-full font-bold hover:bg-sky-600 transition-colors shadow-lg shadow-sky-500/30">
                        Go to Platform Home
                    </button>
                </div>
            </div>
        );
    }

    const { homeContent, aboutContent, productsContent, contactContent, footerContent, updates, logo } = siteData;

    const searchKeyword = page === 'search' ? decodeURIComponent(window.location.pathname.split('/search/')[1].split('/')[0]).replace(/-/g, ' ') : '';
    const capitalizedKeyword = searchKeyword.replace(/\b\w/g, l => l.toUpperCase());
    const relatedUpdate = page === 'search' ? updates?.find(u => u.seoKeywords?.some(kw => kw.replace(/-/g, ' ').toLowerCase() === searchKeyword.toLowerCase())) : null;

    return (
        <div className="min-h-screen flex flex-col font-sans bg-slate-50 relative selection:bg-sky-500 selection:text-white overflow-x-hidden w-full">
            
            {/* FLOATING BACK TO DASHBOARD BUTTON */}
            {window.location.pathname.includes('/dashboard/site') && (
                <button 
                    onClick={() => navigate('/dashboard')} 
                    className="fixed bottom-8 right-8 z-50 flex items-center justify-center w-14 h-14 bg-slate-900 text-white rounded-full shadow-[0_10px_30px_rgba(0,0,0,0.3)] hover:scale-110 hover:bg-slate-800 transition-all cursor-pointer group border border-slate-700"
                    title="Back to Dashboard"
                >
                    <svg stroke="currentColor" fill="none" strokeWidth="2.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg" className="transform group-hover:-translate-x-1 transition-transform">
                        <line x1="19" y1="12" x2="5" y2="12"></line>
                        <polyline points="12 19 5 12 12 5"></polyline>
                    </svg>
                </button>
            )}
            {/* STICKY NAVBAR - GLASSMORPHISM */}
            <header className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'bg-white/80 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
                <div className="container mx-auto max-w-7xl px-6 flex items-center justify-between">
                    {/* Logo Area */}
                    <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate(`${basePath}/${domainName}/home`)}>
                        <img 
                            src={logo && logo !== 'https://via.placeholder.com/150x50?text=LOGO' ? logo : 'https://via.placeholder.com/150x50?text=LOGO'} 
                            alt="Logo" 
                            className="h-10 object-contain" 
                            style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))'}}
                        />
                    </div>
                    
                    {/* Navigation Links */}
                    <nav className="hidden md:flex items-center gap-8 bg-white/50 backdrop-blur-md px-8 py-3 rounded-full border border-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                        {['home', 'about', 'products', 'updates', 'contact'].map((item) => (
                            <button 
                                key={item} 
                                onClick={() => navigate(`${basePath}/${domainName}/${item}`)}
                                className={`text-sm font-bold capitalize transition-colors relative ${(!page && item === 'home') || page === item ? 'text-sky-500' : 'text-gray-600 hover:text-sky-500'}`}
                            >
                                {item}
                                {((!page && item === 'home') || page === item) && (
                                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 bg-sky-500 rounded-full"></span>
                                )}
                            </button>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-4">

                        <form onSubmit={handleSearch} className="hidden xl:flex relative">
                            <input 
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-40 xl:w-48 bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-full pl-4 pr-10 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-all shadow-inner"
                            />
                            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-sky-500">
                                <FiSearch />
                            </button>
                        </form>
                        <button onClick={() => setIsCartOpen(true)} className="relative p-3 bg-white/80 backdrop-blur-md rounded-full shadow-sm border border-gray-100 hover:bg-sky-50 hover:text-sky-500 transition-colors group">
                            <FiShoppingCart className="text-xl text-gray-700 group-hover:text-sky-500 transition-colors" />
                            {cartItems.length > 0 && (
                                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-md border-2 border-white transform scale-110">
                                    {cartItems.length}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-grow flex flex-col pt-24 pb-12">
                
                {/* HERO SECTION (HOME OR SEARCH) */}
                {(!page || page === 'home' || page === 'search') && (
                    <section className="relative min-h-[85vh] flex items-center justify-center px-6 overflow-hidden">
                        {homeContent?.image ? (
                            <img src={homeContent.image} alt="Hero Background" className="absolute inset-0 w-full h-full object-cover z-0" />
                        ) : (
                            <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-sky-900 to-slate-800 z-0"></div>
                        )}
                        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-0"></div>
                        
                        <div className="relative z-10 text-center max-w-4xl mx-auto flex flex-col items-center">
                            <span className="px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-6 shadow-2xl">
                                {`Welcome to ${siteData.businessName}`}
                            </span>
                            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-[1.1] tracking-tight drop-shadow-2xl capitalize">
                                {page === 'search' ? capitalizedKeyword : (homeContent?.title || 'Welcome to our website!')}
                            </h1>
                            <p className="text-xl md:text-2xl text-gray-200 mb-10 max-w-2xl font-light drop-shadow-md">
                                {homeContent?.description || 'Update your website regularly and relevantly to grow the search traffic on your domain.'}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button onClick={() => navigate(`${basePath}/${domainName}/products`)} className="px-8 py-4 bg-sky-500 hover:bg-sky-400 text-white font-bold rounded-full shadow-[0_0_40px_rgba(14,165,233,0.4)] transition-all flex items-center gap-2">
                                    Explore Products <FiArrowRight />
                                </button>
                                <button onClick={() => navigate(`${basePath}/${domainName}/contact`)} className="px-8 py-4 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/30 text-white font-bold rounded-full transition-all">
                                    Contact Us
                                </button>
                            </div>
                        </div>
                    </section>
                )}

                {/* SINGLE UPDATE VIEW */}
                {(page === 'update') && (
                    <section className="bg-white min-h-[85vh]">
                        {(() => {
                            let updateToRender = null;
                            if (page === 'search') {
                                updateToRender = relatedUpdate;
                            } else {
                                const updateId = window.location.pathname.split('/').pop();
                                updateToRender = updates?.find(u => u._id === updateId);
                            }

                            if (!updateToRender) {
                                return (
                                    <div className="text-center py-24 text-gray-500">
                                        Update not found for this link.
                                        <br/>
                                        <button onClick={() => navigate(`${basePath}/${domainName}/home`)} className="mt-4 text-[#10b981] hover:underline">Return to Home</button>
                                    </div>
                                );
                            }

                            const titleToUse = page === 'search' ? capitalizedKeyword : updateToRender.title;

                            return (
                                <>
                                    <div className="bg-gray-50 py-12 text-center border-b border-gray-100">
                                        <h1 className="text-3xl font-bold text-gray-900 mb-4">{titleToUse}</h1>
                                        <div className="text-sm text-gray-500">
                                            <span className="cursor-pointer hover:text-[#10b981] transition-colors" onClick={() => navigate(`${basePath}/${domainName}/home`)}>Home</span> / <span className="cursor-pointer hover:text-[#10b981] transition-colors" onClick={() => navigate(`${basePath}/${domainName}/updates`)}>All Updates</span> / <span className="text-[#10b981]">{titleToUse}</span>
                                        </div>
                                    </div>
                                    <div className="container mx-auto max-w-5xl py-12 px-6">
                                        {updateToRender.image && (
                                            <div className="mb-8 max-w-3xl">
                                                <img src={updateToRender.image} alt={updateToRender.title} className="w-full h-auto object-cover" />
                                            </div>
                                        )}
                                        <p className="text-gray-500 text-sm mb-2 font-medium">
                                            {new Date(updateToRender.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toLowerCase()}
                                        </p>
                                        <p className="text-gray-800 text-base leading-relaxed mb-8 whitespace-pre-wrap">{updateToRender.description}</p>
                                        <hr className="border-gray-200 mb-8" />
                                        <div className="text-sm text-gray-500 leading-relaxed mb-6">
                                            <span className="font-bold text-gray-800 tracking-wide uppercase">TAGS : </span>
                                            {updateToRender.seoKeywords?.map((kw, idx) => (
                                                <React.Fragment key={idx}>
                                                    <span 
                                                        className="cursor-pointer text-sky-600 hover:text-sky-800 hover:underline"
                                                        onClick={() => navigate(`${basePath}/${domainName}/search/${kw}`)}
                                                    >
                                                        {kw.replace(/-/g, ' ')}
                                                    </span>
                                                    {idx < updateToRender.seoKeywords.length - 1 && ' , '}
                                                </React.Fragment>
                                            ))}
                                        </div>
                                        
                                        {/* SOCIAL SHARE BUTTONS */}
                                        <div className="flex items-center gap-4 mt-8 pt-6 border-t border-gray-100">
                                            <span className="text-sm font-bold text-gray-800 tracking-wide uppercase">Share :</span>
                                            <button className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition-colors shadow-sm" onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}>
                                                <FaFacebookF size={14} />
                                            </button>
                                            <button className="w-10 h-10 rounded-full bg-sky-500 text-white flex items-center justify-center hover:bg-sky-600 transition-colors shadow-sm" onClick={() => window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(window.location.href)}&text=${encodeURIComponent(updateToRender.title)}`, '_blank')}>
                                                <FaTwitter size={14} />
                                            </button>
                                            <button className="w-10 h-10 rounded-full bg-blue-800 text-white flex items-center justify-center hover:bg-blue-900 transition-colors shadow-sm" onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank')}>
                                                <FaLinkedinIn size={14} />
                                            </button>
                                            <button className="w-10 h-10 rounded-full bg-red-600 text-white flex items-center justify-center hover:bg-red-700 transition-colors shadow-sm" onClick={() => window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(updateToRender.image || '')}&description=${encodeURIComponent(updateToRender.title)}`, '_blank')}>
                                                <FaPinterestP size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                    </section>
                )}

                {/* ABOUT SECTION */}
                {(!page || page === 'home' || page === 'about' || page === 'search') && (
                    <section className="py-24 px-6 bg-white relative">
                        <div className="container mx-auto max-w-7xl flex flex-col md:flex-row items-center gap-16">
                            <div className="w-full md:w-1/2 relative">
                                <div className="absolute -inset-4 bg-sky-100 rounded-[3rem] -z-10"></div>
                                <div className="rounded-3xl overflow-hidden shadow-2xl bg-gray-100 aspect-square">
                                    {aboutContent?.image ? (
                                        <img src={aboutContent.image} alt="About Us" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>
                                    )}
                                </div>
                            </div>
                            <div className="w-full md:w-1/2">
                                <h4 className="text-sky-500 font-bold tracking-widest uppercase text-sm mb-3">Our Story</h4>
                                <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
                                    {aboutContent?.title || 'About Us'}
                                </h2>
                                <p className="text-lg text-gray-600 leading-relaxed mb-8">
                                    {aboutContent?.description || 'Add your detailed business description here to help customers understand who you are and what you stand for.'}
                                </p>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="border-l-4 border-sky-500 pl-4">
                                        <h4 className="text-2xl font-black text-gray-900">100%</h4>
                                        <p className="text-sm text-gray-500 font-medium">Commitment</p>
                                    </div>
                                    <div className="border-l-4 border-rose-500 pl-4">
                                        <h4 className="text-2xl font-black text-gray-900">24/7</h4>
                                        <p className="text-sm text-gray-500 font-medium">Support</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* PRODUCTS SECTION */}
                {(!page || page === 'home' || page === 'products' || page === 'search') && (
                    <section className="py-24 px-6 bg-slate-50 border-t border-slate-100">
                        <div className="container mx-auto max-w-7xl">
                            <div className="text-center max-w-3xl mx-auto mb-16">
                                <h4 className="text-rose-500 font-bold tracking-widest uppercase text-sm mb-3">Premium Quality</h4>
                                <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
                                    {productsContent?.title || 'Our Products'}
                                </h2>
                                <p className="text-lg text-gray-600 leading-relaxed">
                                    {productsContent?.description || 'Explore our exclusive range of high-quality products built to exceed your expectations.'}
                                </p>
                            </div>

                            {productsContent?.productsList && productsContent.productsList.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {productsContent.productsList.map((product, idx) => (
                                        <div key={idx} className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-[0_20px_40px_rgb(0,0,0,0.08)] transition-all group flex flex-col h-full">
                                            <div className="rounded-2xl overflow-hidden bg-gray-50 mb-6 aspect-w-4 aspect-h-3 relative">
                                                {product.image ? (
                                                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-gray-300">No Image</div>
                                                )}
                                                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full font-black text-gray-900 shadow-sm">
                                                    ${product.price || '0.00'}
                                                </div>
                                            </div>
                                            <div className="flex-grow flex flex-col justify-between">
                                                <div>
                                                    <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name || 'Unnamed Product'}</h3>
                                                    <p className="text-gray-500 text-sm mb-6 leading-relaxed line-clamp-3">{product.description || 'No description available.'}</p>
                                                </div>
                                                <button 
                                                    onClick={() => addToCart(product)}
                                                    className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${addedItems[product._id || product.name] ? 'bg-green-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg'}`}
                                                >
                                                    {addedItems[product._id || product.name] ? (
                                                        <><FiCheck /> Added</>
                                                    ) : (
                                                        <><FiShoppingCart /> Add to Cart</>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm">
                                    <div className="w-20 h-20 bg-gray-50 text-gray-300 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl">🛍️</div>
                                    <h3 className="text-xl font-bold text-gray-800 mb-2">No Products Yet</h3>
                                    <p className="text-gray-500">Products will appear here once they are added from the dashboard.</p>
                                </div>
                            )}
                        </div>
                    </section>
                )}

                {/* UPDATES SECTION */}
                {(!page || page === 'home' || page === 'updates' || page === 'search') && (
                    <section className="py-16 px-6 bg-white border-t border-slate-100">
                        <div className="container mx-auto max-w-6xl">
                            <div className="text-center mb-16">
                                <h2 className="text-3xl font-bold text-gray-900 inline-block border-b-[3px] border-black pb-2">updates</h2>
                            </div>

                            {updates && updates.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {updates.map(update => (
                                        <div key={update._id} className="bg-white border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex flex-row min-h-[160px]">
                                            <div className="w-2/5 bg-gray-100 flex items-center justify-center border-r border-gray-50">
                                                {update.image ? (
                                                    <img src={update.image} alt={update.title} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-gray-400 text-sm text-center px-2">no image<br/>available</span>
                                                )}
                                            </div>
                                            <div className="w-3/5 p-6 flex flex-col justify-center items-start">
                                                <h3 className="text-lg text-gray-800 mb-3 leading-snug">{update.title}</h3>
                                                <button 
                                                    onClick={() => navigate(`${basePath}/${domainName}/update/${update._id}`)} 
                                                    className="text-[#10b981] text-xs font-bold uppercase tracking-wide flex items-center gap-1 hover:opacity-80 transition-opacity mb-4"
                                                >
                                                    VIEW MORE →
                                                </button>
                                                <p className="text-xs text-gray-400">
                                                    {new Date(update.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toLowerCase()}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12 text-gray-500">No updates published yet.</div>
                            )}
                        </div>
                    </section>
                )}

                {/* CONTACT SECTION */}
                {(!page || page === 'home' || page === 'contact' || page === 'search') && (
                    <section className="py-24 px-6 bg-slate-900 text-white relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                            <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-sky-500/20 blur-[120px]"></div>
                            <div className="absolute -bottom-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-rose-500/20 blur-[120px]"></div>
                        </div>
                        
                        <div className="container mx-auto max-w-7xl relative z-10">
                            <div className="flex flex-col md:flex-row gap-16">
                                <div className="w-full md:w-1/3">
                                    <h4 className="text-sky-400 font-bold tracking-widest uppercase text-sm mb-3">Get in Touch</h4>
                                    <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
                                        {contactContent?.title || 'Contact Us'}
                                    </h2>
                                    <p className="text-gray-400 text-lg mb-10 leading-relaxed">
                                        {contactContent?.description || 'Have a question or want to work together? Fill out the form or reach out directly.'}
                                    </p>
                                    
                                    <div className="space-y-6">
                                        <div className="flex items-center gap-4 text-gray-300">
                                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-xl"><FiMapPin /></div>
                                            <div>
                                                <p className="text-sm text-gray-500 font-medium">Address</p>
                                                <p className="font-bold text-white">{footerContent?.address || 'India'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 text-gray-300">
                                            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-xl"><FiPhone /></div>
                                            <div>
                                                <p className="text-sm text-gray-500 font-medium">Phone</p>
                                                <p className="font-bold text-white">{footerContent?.phone || '+910000000000'}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="w-full md:w-2/3">
                                    <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-3xl h-full flex flex-col">
                                        <h3 className="text-2xl font-bold mb-6">Our Location</h3>
                                        <div className="flex-1 rounded-2xl overflow-hidden bg-slate-800">
                                            <iframe 
                                                src={contactContent?.mapUrl || "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d224345.83923192776!2d77.06889754725782!3d28.52758200617607!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5b347eb62d%3A0x52c2b7494e204dce!2sNew%20Delhi%2C%20Delhi!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"} 
                                                width="100%" 
                                                height="100%" 
                                                style={{border:0, minHeight: '300px'}} 
                                                allowFullScreen="" 
                                                loading="lazy" 
                                                referrerPolicy="no-referrer-when-downgrade"
                                                title="Google Maps Location"
                                            ></iframe>
                                        </div>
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
                            src={logo && logo !== 'https://via.placeholder.com/150x50?text=LOGO' ? logo : 'https://via.placeholder.com/150x50?text=LOGO'} 
                            alt="Logo" 
                            className="h-10 object-contain mb-6 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition-all" 
                        />
                        <p className="text-sm leading-relaxed mb-6">
                            Building better experiences for our customers through premium quality products and services.
                        </p>
                        <div className="flex gap-4">
                            {footerContent?.facebook && <a href={footerContent.facebook} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors"><FaFacebookF /></a>}
                            {footerContent?.twitter && <a href={footerContent.twitter} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors"><FaTwitter /></a>}
                            {footerContent?.linkedin && <a href={footerContent.linkedin} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors"><FaLinkedinIn /></a>}
                            {footerContent?.instagram && <a href={footerContent.instagram} className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-sky-500 hover:text-white transition-colors"><FaInstagram /></a>}
                        </div>
                    </div>

                    <div>
                        <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Quick Links</h4>
                        <ul className="space-y-3">
                            {footerContent?.quickLinks && footerContent.quickLinks.length > 0 ? (
                                footerContent.quickLinks.map((link, idx) => (
                                    <li key={idx}><a href={link.url} className="hover:text-sky-400 transition-colors text-sm">{link.label}</a></li>
                                ))
                            ) : (
                                ['Home', 'About Us', 'Services', 'Products', 'Contact Us'].map(l => (
                                    <li key={l}><a href="#" className="hover:text-sky-400 transition-colors text-sm">{l}</a></li>
                                ))
                            )}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Our Services</h4>
                        <ul className="space-y-3">
                            {footerContent?.ourServices && footerContent.ourServices.length > 0 ? (
                                footerContent.ourServices.map((link, idx) => (
                                    <li key={idx}><a href={link.url} className="hover:text-sky-400 transition-colors text-sm">{link.label}</a></li>
                                ))
                            ) : (
                                ['Consulting', 'Development', 'Design'].map(l => (
                                    <li key={l}><a href="#" className="hover:text-sky-400 transition-colors text-sm">{l}</a></li>
                                ))
                            )}
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-white font-bold mb-6 uppercase tracking-wider text-sm">Contact Info</h4>
                        <ul className="space-y-4">
                            <li className="flex gap-3 items-start">
                                <FiMapPin className="mt-1 text-sky-500 shrink-0" />
                                <span className="text-sm">{footerContent?.address || 'India'}</span>
                            </li>
                            <li className="flex gap-3 items-center">
                                <FiPhone className="text-sky-500 shrink-0" />
                                <span className="text-sm">{footerContent?.phone || '+910000000000'}</span>
                            </li>
                        </ul>
                    </div>
                </div>
                <div className="container mx-auto max-w-7xl px-6 mt-16 pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-sm">© {new Date().getFullYear()} {siteData.businessName}. All rights reserved.</p>
                    <p className="text-sm text-gray-500">Powered by <span className="font-bold text-sky-500">GoTech</span></p>
                </div>
            </footer>

            {/* SLIDING CART SIDEBAR */}
            <div className={`fixed inset-0 bg-black/50 z-50 transition-opacity duration-300 ${isCartOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsCartOpen(false)}></div>
            
            <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isCartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-white">
                    <h2 className="text-2xl font-black text-gray-900 flex items-center gap-3">
                        <FiShoppingCart /> Your Cart
                        <span className="bg-rose-100 text-rose-600 text-sm py-1 px-3 rounded-full">{cartItems.length} items</span>
                    </h2>
                    <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors">
                        <FiX className="text-2xl" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 bg-slate-50">
                    {cartItems.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                            <div className="w-24 h-24 bg-sky-50 rounded-full flex items-center justify-center text-sky-300 text-4xl mb-4">
                                <FiShoppingCart />
                            </div>
                            <h3 className="text-xl font-bold text-gray-800">Your cart is empty</h3>
                            <p className="text-gray-500 max-w-[250px]">Looks like you haven't added any products to your cart yet.</p>
                            <button onClick={() => {setIsCartOpen(false); navigate(`${basePath}/${domainName}/products`)}} className="mt-4 px-6 py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-colors">
                                Start Shopping
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {cartItems.map((item, index) => (
                                <div key={index} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4 relative group">
                                    <div className="w-20 h-20 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-100">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No Img</div>
                                        )}
                                    </div>
                                    <div className="flex-1 pr-8">
                                        <h4 className="font-bold text-gray-900 mb-1">{item.name || 'Unnamed Product'}</h4>
                                        <p className="text-sky-500 font-black">${item.price || '0.00'}</p>
                                    </div>
                                    <button 
                                        onClick={() => removeFromCart(index)}
                                        className="absolute top-4 right-4 p-2 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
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
                            <span className="text-3xl font-black text-gray-900">${cartTotal.toFixed(2)}</span>
                        </div>
                        <button className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
                            Proceed to Checkout <FiArrowRight />
                        </button>
                    </div>
                )}
            </div>

        </div>
    );
};

export default SiteView;
