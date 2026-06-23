import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiX, FiCamera } from 'react-icons/fi';

const UpdateWebsiteForm = ({ closeModal, existingData, refreshData, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [postSuccess, setPostSuccess] = useState(false);
    const fileInputRef = useRef(null);
    
    // State to hold both the visual "Update" and the underlying website metadata
    const [formData, setFormData] = useState({
        businessName: '',
        category: '',
        domainName: '',
        homeTitle: '',
        homeDescription: '',
        aboutTitle: '',
        aboutDescription: '',
        footerAddress: '',
        footerPhone: '',
    });

    // Form states specifically mimicking the image provided
    const [updateTitle, setUpdateTitle] = useState('');
    const [updateDesc, setUpdateDesc] = useState('');
    const [updateImage, setUpdateImage] = useState('');
    const [socials, setSocials] = useState({
        facebook: false,
        instagram: false,
        twitter: false,
        linkedin: false
    });

    useEffect(() => {
        if (existingData) {
            setFormData({
                businessName: existingData.businessName || '',
                category: existingData.category || '',
                domainName: existingData.domainName || '',
                homeTitle: existingData.homeContent?.title || '',
                homeDescription: existingData.homeContent?.description || '',
                aboutTitle: existingData.aboutContent?.title || '',
                aboutDescription: existingData.aboutContent?.description || '',
                footerAddress: existingData.footerContent?.address || '',
                footerPhone: existingData.footerContent?.phone || '',
            });
        }
    }, [existingData]);

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSocialChange = (e) => {
        const { name, checked } = e.target;
        setSocials(prev => ({ ...prev, [name]: checked }));
    };

    const generateDomain = () => {
        if (!formData.businessName) return;
        const base = formData.businessName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        const randomStr = Math.random().toString(36).substring(2, 6);
        setFormData(prev => ({ ...prev, domainName: `${base}-${randomStr}` }));
    };

    // Compress image to stay within limits
    const compressImage = (file, maxWidth = 1200, quality = 0.7) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    // Scale down if needed
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    const compressed = canvas.toDataURL('image/jpeg', quality);
                    console.log('Image compressed:', (compressed.length / 1024 / 1024).toFixed(2), 'MB');
                    resolve(compressed);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                // Compress large images
                const compressed = await compressImage(file, 1200, 0.6);
                setUpdateImage(compressed);
            } else {
                // Compress even small images to be safe
                const compressed = await compressImage(file, 1200, 0.8);
                setUpdateImage(compressed);
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                businessName: formData.businessName,
                category: formData.category,
                domainName: formData.domainName,
                homeContent: {
                    title: formData.homeTitle || 'Welcome to our website',
                    description: formData.homeDescription || 'Update your website regularly and relevantly to grow the search traffic...'
                },
                aboutContent: {
                    title: formData.aboutTitle || 'About Us',
                    description: formData.aboutDescription || 'Learn more about us here.'
                },
                footerContent: {
                    address: formData.footerAddress || 'India',
                    phone: formData.footerPhone || '+910000000000'
                },
                newUpdate: (updateTitle || updateDesc || updateImage) ? {
                    title: updateTitle,
                    description: updateDesc,
                    image: updateImage
                } : null
            };

            console.log('Sending payload, image size:', updateImage ? (updateImage.length / 1024 / 1024).toFixed(2) + ' MB' : 'No image');

            const token = localStorage.getItem("token");
            const response = await axios.post('http://localhost:5000/api/business/update', payload, {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                withCredentials: true
            });
            
            console.log('Post response:', response.data.message);
            await refreshData();

            const hasSocials = Object.values(socials).some(val => val === true);

            if (hasSocials) {
                // Show interactive social media screen
                setPostSuccess(true);
            } else {
                if (onSuccess) onSuccess();
                closeModal();
            }

        } catch (error) {
            console.error("Error updating website data:", error);
            if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
                alert("Failed to connect to the backend server. Please make sure your backend is running on port 5000!");
            } else {
                const errMsg = error.response?.data?.message || error.response?.data?.error || error.message || "Unknown error";
                alert(`Failed to update: ${errMsg}`);
            }
        } finally {
            setLoading(false);
        }
    };

    if (postSuccess) {
        const shareText = encodeURIComponent(updateTitle + "\n\n" + updateDesc);
        const websiteUrl = existingData?.domainName ? `https://${existingData.domainName}.boostsite.com` : "https://boostsite.com";

        const handleSocialClick = (network) => {
            if (network === 'twitter') window.open(`https://twitter.com/intent/tweet?text=${shareText}&url=${websiteUrl}`, '_blank');
            if (network === 'facebook') window.open(`https://www.facebook.com/sharer/sharer.php?u=${websiteUrl}&quote=${shareText}`, '_blank');
            if (network === 'instagram') window.open('https://www.instagram.com/', '_blank');
            if (network === 'linkedin') window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${websiteUrl}`, '_blank');
        };

        return (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md text-center border-t-4 border-sky-400 relative overflow-hidden">
                    <div className="w-16 h-16 bg-green-50 text-green-500 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 shadow-inner">
                        ✓
                    </div>
                    <h2 className="text-2xl font-black text-gray-800 mb-2 tracking-tight">Update Published!</h2>
                    <p className="text-sm text-gray-600 mb-6 font-medium">
                        Your website has been updated successfully.<br/>
                        Now, activate and post to your selected social platforms:
                    </p>
                    
                    <div className="flex flex-col gap-3 mb-6">
                        {socials.facebook && (
                            <button onClick={() => handleSocialClick('facebook')} className="w-full py-2.5 bg-[#1877F2] text-white rounded-lg font-bold text-sm shadow hover:bg-[#166FE5] transition flex items-center justify-center gap-2">
                                Activate & Post to Facebook
                            </button>
                        )}
                        {socials.twitter && (
                            <button onClick={() => handleSocialClick('twitter')} className="w-full py-2.5 bg-[#000000] text-white rounded-lg font-bold text-sm shadow hover:bg-gray-800 transition flex items-center justify-center gap-2">
                                Activate & Post to X (Twitter)
                            </button>
                        )}
                        {socials.instagram && (
                            <button onClick={() => handleSocialClick('instagram')} className="w-full py-2.5 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F56040] text-white rounded-lg font-bold text-sm shadow hover:opacity-90 transition flex items-center justify-center gap-2">
                                Activate & Post to Instagram
                            </button>
                        )}
                        {socials.linkedin && (
                            <button onClick={() => handleSocialClick('linkedin')} className="w-full py-2.5 bg-[#0A66C2] text-white rounded-lg font-bold text-sm shadow hover:bg-[#084e96] transition flex items-center justify-center gap-2">
                                Activate & Post to LinkedIn
                            </button>
                        )}
                    </div>

                    <div className="bg-sky-50/50 border border-sky-200 p-4 rounded-xl text-left shadow-sm mb-6">
                        <h4 className="text-xs font-bold text-sky-800 mb-1 flex items-center gap-2">
                            <span>💡</span> QUICK TIP:
                        </h4>
                        <p className="text-xs text-sky-700 font-medium ml-6">
                            Clicking the buttons above will open the login page for each platform. Log in, and if you selected an image earlier, simply attach it there to complete the post!
                        </p>
                    </div>

                    <button onClick={() => { if (onSuccess) onSuccess(); closeModal(); }} className="text-gray-500 hover:text-gray-800 font-bold text-sm underline transition-colors">
                        Close Window
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto pt-10 pb-10">
            <div className="bg-white rounded-3xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] w-full max-w-4xl max-h-full flex flex-col overflow-hidden relative">
                
                {/* Decorative Accent */}
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-sky-400 via-sky-500 to-rose-400"></div>

                {/* Header */}
                <div className="px-8 py-6 border-b border-gray-100/80 flex items-center justify-between shrink-0 bg-white z-10">
                    <div>
                        <h2 className="text-2xl font-black bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent tracking-tight">Create New Update</h2>
                        <p className="text-xs text-gray-400 mt-1 font-medium">Keep your audience engaged and boost your SEO.</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 text-sm text-gray-500 cursor-pointer hover:text-gray-700 transition-colors bg-gray-50 px-3 py-1.5 rounded-full">
                            <input type="checkbox" className="w-4 h-4 border-gray-300 rounded text-sky-500 focus:ring-sky-500" />
                            <span className="font-medium text-xs">Rich Text</span>
                        </label>
                        <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center bg-gray-50 hover:bg-rose-50 text-gray-400 hover:text-rose-500 rounded-full transition-colors">
                            <FiX className="text-xl" />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="p-8 overflow-y-auto flex-1 bg-gray-50/30">
                    
                    <div className="space-y-6">
                        {/* Title Input */}
                        <div className="relative group">
                            <input 
                                type="text" 
                                value={updateTitle}
                                onChange={(e) => setUpdateTitle(e.target.value)}
                                maxLength={100}
                                placeholder="Enter a catchy title..." 
                                className="w-full px-5 py-4 bg-white border border-gray-200 rounded-2xl text-gray-800 text-lg font-medium focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-400/10 transition-all shadow-sm group-hover:shadow-md"
                            />
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
                                <span className={`text-xs font-bold px-2 py-1 rounded-md ${updateTitle.length > 80 ? 'bg-rose-100 text-rose-600' : 'bg-gray-100 text-gray-400'}`}>
                                    {100 - updateTitle.length}
                                </span>
                            </div>
                        </div>

                        {/* Image & Textarea Split */}
                        <div className="flex flex-col md:flex-row bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm h-64 hover:shadow-md transition-shadow">
                            
                            {/* Image Upload Area */}
                            <div className="w-full md:w-2/5 bg-gray-50/80 border-r border-gray-100 flex flex-col items-center justify-center p-6 text-center relative group overflow-hidden">
                                {updateImage ? (
                                    <>
                                        <img src={updateImage} alt="Preview" className="absolute inset-0 w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 backdrop-blur-sm transition-all duration-300 flex flex-col items-center justify-center gap-3">
                                            <button 
                                                type="button" 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="px-5 py-2 bg-white/90 text-gray-900 font-bold text-xs rounded-full hover:bg-white transition-transform hover:scale-105 shadow-lg"
                                            >
                                                CHANGE IMAGE
                                            </button>
                                            <button 
                                                type="button" 
                                                onClick={() => setUpdateImage('')}
                                                className="px-5 py-2 bg-rose-500/90 text-white font-bold text-xs rounded-full hover:bg-rose-500 transition-transform hover:scale-105 shadow-lg"
                                            >
                                                REMOVE
                                            </button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center transform group-hover:-translate-y-1 transition-transform">
                                        <div className="w-16 h-16 bg-sky-100 text-sky-500 rounded-full flex items-center justify-center mb-4 shadow-inner">
                                            <FiCamera className="text-2xl" />
                                        </div>
                                        <p className="text-[11px] text-gray-500 mb-4 font-medium leading-relaxed px-4">
                                            High quality PNG or JPEG<br/>
                                            Max 5 MB • Min 600 px
                                        </p>
                                        <button 
                                            type="button" 
                                            onClick={() => fileInputRef.current?.click()}
                                            className="px-6 py-2 border-2 border-sky-100 bg-white text-sky-500 font-bold text-xs rounded-full hover:bg-sky-50 hover:border-sky-200 transition-colors shadow-sm"
                                        >
                                            BROWSE FILES
                                        </button>
                                    </div>
                                )}
                                <input 
                                    type="file" 
                                    ref={fileInputRef} 
                                    onChange={handleImageChange} 
                                    accept="image/*" 
                                    className="hidden" 
                                />
                            </div>
                            
                            {/* Textarea Area */}
                            <div className="w-full md:w-3/5 relative">
                                <textarea 
                                    value={updateDesc}
                                    onChange={(e) => setUpdateDesc(e.target.value)}
                                    placeholder="Write a compelling update... What's new? Any special offers?"
                                    className="w-full h-full p-6 resize-none focus:outline-none text-gray-700 text-base leading-relaxed bg-transparent"
                                ></textarea>
                            </div>
                        </div>

                        {/* Social Media Distribution */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-800">Distribute Update</h4>
                                    <p className="text-xs text-gray-400">Also post this update to your connected social channels.</p>
                                </div>
                                <span className="text-[10px] font-bold bg-green-100 text-green-600 px-2 py-1 rounded uppercase tracking-wider mt-2 sm:mt-0">Boost Reach</span>
                            </div>
                            
                            <div className="flex flex-wrap gap-3">
                                {['facebook', 'instagram', 'twitter', 'linkedin'].map((network) => (
                                    <label key={network} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer transition-all ${socials[network] ? 'bg-sky-50 border-sky-300' : 'bg-gray-50 border-gray-200 hover:bg-white hover:border-gray-300'}`}>
                                        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${socials[network] ? 'bg-sky-500 border-sky-500' : 'bg-white border-gray-300'}`}>
                                            {socials[network] && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                        </div>
                                        <input 
                                            type="checkbox" 
                                            name={network}
                                            checked={socials[network]}
                                            onChange={handleSocialChange}
                                            className="hidden" 
                                        />
                                       <span className={`text-xs font-bold capitalize ${socials[network] ? 'text-sky-700' : 'text-gray-500'}`}>
                                            {network}
                                       </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-end gap-3 mt-8 pt-6 border-t border-gray-200/60">
                        <button type="button" onClick={closeModal} className="px-8 py-3 bg-white border border-gray-200 text-gray-600 font-bold text-sm rounded-xl hover:bg-gray-50 hover:text-gray-800 transition-all shadow-sm">
                            CANCEL
                        </button>
                        <button type="button" onClick={closeModal} className="px-8 py-3 bg-rose-50 text-rose-500 font-bold text-sm rounded-xl hover:bg-rose-100 transition-all shadow-sm flex items-center justify-center gap-2">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            SCHEDULE
                        </button>
                        <button type="submit" disabled={loading} className="px-8 py-3 bg-gradient-to-r from-sky-400 to-sky-500 text-white font-black text-sm rounded-xl shadow-[0_8px_20px_rgba(56,189,248,0.4)] hover:shadow-[0_8px_25px_rgba(56,189,248,0.5)] hover:-translate-y-0.5 transition-all disabled:opacity-70 disabled:hover:translate-y-0 flex items-center justify-center gap-2">
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    PUBLISHING...
                                </>
                            ) : (
                                <>
                                    PUBLISH NOW
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default UpdateWebsiteForm;
