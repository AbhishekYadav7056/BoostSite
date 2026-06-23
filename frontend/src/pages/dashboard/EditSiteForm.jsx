import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { FiCamera, FiPlus, FiTrash2, FiSave } from 'react-icons/fi';

const EditSiteForm = ({ section, businessData, refreshData }) => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({});
    const [productsList, setProductsList] = useState([]);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if (businessData) {
            let initialData = { title: '', description: '', image: '' };
            if (section === 'home') {
                initialData = { ...businessData.homeContent };
                if (businessData.footerContent) {
                    initialData.footerAddress = businessData.footerContent.address || '';
                    initialData.footerPhone = businessData.footerContent.phone || '';
                    initialData.footerEmail = businessData.footerContent.footerEmail || '';
                }
                if (businessData.contactContent) {
                    initialData.mapUrl = businessData.contactContent.mapUrl || '';
                }
            }
            if (section === 'about' && businessData.aboutContent) initialData = { ...businessData.aboutContent };
            if (section === 'products' && businessData.productsContent) {
                initialData = { title: businessData.productsContent.title || '', description: businessData.productsContent.description || '', image: businessData.productsContent.image || '' };
                setProductsList(businessData.productsContent.productsList || []);
            }
            if (section === 'contact' && businessData.contactContent) {
                initialData = { ...businessData.contactContent };
                if (businessData.footerContent) {
                    initialData.footerEmail = businessData.footerContent.footerEmail || '';
                }
            }
            
            setFormData(initialData);
        }
    }, [businessData, section]);

    const compressImage = (file, maxWidth = 1200, quality = 0.7) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    resolve(canvas.toDataURL('image/jpeg', quality));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            const compressed = await compressImage(file, 1200, 0.7);
            setFormData(prev => ({ ...prev, image: compressed }));
        }
    };

    const handleProductImageChange = async (index, file) => {
        if (file) {
            const compressed = await compressImage(file, 800, 0.7);
            const newList = [...productsList];
            newList[index].image = compressed;
            setProductsList(newList);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const payload = {
                businessName: businessData.businessName,
                category: businessData.category,
                domainName: businessData.domainName,
                homeContent: section === 'home' ? formData : businessData.homeContent,
                aboutContent: section === 'about' ? formData : businessData.aboutContent,
                productsContent: section === 'products' ? { ...formData, productsList } : businessData.productsContent,
                footerContent: (section === 'home' || section === 'contact') ? { 
                    ...businessData.footerContent, 
                    address: section === 'home' ? formData.footerAddress : (businessData.footerContent?.address || ''), 
                    phone: section === 'home' ? formData.footerPhone : (businessData.footerContent?.phone || ''),
                    footerEmail: formData.footerEmail,
                    email: formData.footerEmail
                } : businessData.footerContent,
                contactContent: section === 'home' ? {
                    ...businessData.contactContent,
                    mapUrl: formData.mapUrl
                } : (section === 'contact' ? {
                    title: formData.title,
                    description: formData.description,
                    mapUrl: formData.mapUrl
                } : businessData.contactContent),
            };

            const token = localStorage.getItem("token");
            await axios.post('http://localhost:5000/api/business/update', payload, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            await refreshData();
            alert(`${section.toUpperCase()} updated successfully!`);
        } catch (error) {
            console.error(error);
            alert('Failed to update.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-black text-gray-800 mb-6 capitalize border-b pb-4">Edit {section} Section</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Title</label>
                    <input 
                        type="text" 
                        value={formData.title || ''}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
                        required
                    />
                </div>

                {(section === 'contact') && (
                    <div className="bg-blue-50/5 border border-blue-500/20 p-6 rounded-2xl mb-8 shadow-sm">
                        <label className="block text-sm font-bold text-blue-400 mb-2 flex items-center gap-2">
                             Public Contact Email (New Field)
                        </label>
                        <input 
                            type="email" 
                            value={formData.footerEmail || ''}
                            onChange={(e) => setFormData({...formData, footerEmail: e.target.value})}
                            className="w-full px-4 py-3 bg-white border border-blue-200 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none text-gray-800"
                            placeholder="yourname@business.com"
                        />
                        <p className="text-[10px] text-blue-300 mt-2 font-medium uppercase tracking-wider">Note: This email will be visible to everyone on your website.</p>
                    </div>
                )}

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
                    <textarea 
                        value={formData.description || ''}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl h-32 resize-none focus:ring-2 focus:ring-sky-400 outline-none"
                        required
                    />
                </div>

                {section !== 'contact' && (
                    <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Cover Image</label>
                    {formData.image ? (
                        <div className="relative w-full h-48 rounded-xl overflow-hidden group">
                            <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="px-4 py-2 bg-white text-gray-900 font-bold rounded-lg mr-2">Change</button>
                                <button type="button" onClick={() => setFormData({...formData, image: ''})} className="px-4 py-2 bg-rose-500 text-white font-bold rounded-lg">Remove</button>
                            </div>
                        </div>
                    ) : (
                        <div onClick={() => fileInputRef.current?.click()} className="w-full h-48 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                            <FiCamera className="text-3xl text-gray-400 mb-2" />
                            <span className="text-gray-500 font-medium">Click to upload image</span>
                        </div>
                    )}
                    <input type="file" ref={fileInputRef} onChange={handleImageChange} className="hidden" accept="image/*" />
                </div>
                )}

                {(section === 'contact' || section === 'home') && (
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-2">Google Maps Embed URL</label>
                            <input 
                                type="text" 
                                value={formData.mapUrl || ''}
                                onChange={(e) => setFormData({...formData, mapUrl: e.target.value})}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
                                placeholder="https://www.google.com/maps/embed?pb=..."
                            />
                            <p className="text-xs text-gray-500 mt-2">Paste the 'src' link from Google Maps 'Embed a map' feature.</p>
                        </div>
                    </div>
                )}

                {section === 'home' && (
                    <div className="mt-8 border-t pt-8 space-y-6">
                        <h3 className="text-xl font-bold text-gray-800">Footer Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Footer Address</label>
                                <input 
                                    type="text" 
                                    value={formData.footerAddress || ''}
                                    onChange={(e) => setFormData({...formData, footerAddress: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Footer Phone</label>
                                <input 
                                    type="text" 
                                    value={formData.footerPhone || ''}
                                    onChange={(e) => setFormData({...formData, footerPhone: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Footer Email</label>
                                <input 
                                    type="email" 
                                    value={formData.footerEmail || ''}
                                    onChange={(e) => setFormData({...formData, footerEmail: e.target.value})}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-sky-400 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {section === 'products' && (
                    <div className="mt-8 border-t pt-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">Products List</h3>
                            <button type="button" onClick={() => setProductsList([...productsList, { name: 'New Product', price: 0, description: '', image: '' }])} className="flex items-center gap-2 bg-sky-100 text-sky-700 px-4 py-2 rounded-lg font-bold text-sm hover:bg-sky-200 transition">
                                <FiPlus /> Add Product
                            </button>
                        </div>

                        <div className="space-y-6">
                            {productsList.map((product, index) => (
                                <div key={index} className="flex flex-col md:flex-row gap-6 bg-gray-50 p-6 rounded-xl border border-gray-200 relative">
                                    <button type="button" onClick={() => setProductsList(productsList.filter((_, i) => i !== index))} className="absolute top-4 right-4 text-rose-500 hover:bg-rose-100 p-2 rounded-lg transition">
                                        <FiTrash2 />
                                    </button>
                                    
                                    <div className="w-full md:w-1/3">
                                        <label className="block text-xs font-bold text-gray-500 mb-2">Product Image</label>
                                        <label className="block w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center cursor-pointer hover:bg-gray-100 overflow-hidden relative">
                                            {product.image ? (
                                                <img src={product.image} className="w-full h-full object-cover" />
                                            ) : (
                                                <FiCamera className="text-2xl text-gray-400" />
                                            )}
                                            <input type="file" onChange={(e) => handleProductImageChange(index, e.target.files[0])} className="hidden" accept="image/*" />
                                        </label>
                                    </div>
                                    <div className="w-full md:w-2/3 space-y-4">
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Name</label>
                                                <input type="text" value={product.name || ''} onChange={(e) => { const l = [...productsList]; l[index].name = e.target.value; setProductsList(l); }} className="w-full px-3 py-2 border rounded-lg" />
                                            </div>
                                            <div className="w-1/3">
                                                <label className="block text-xs font-bold text-gray-500 mb-1">Price (₹)</label>
                                                <input type="number" value={product.price || 0} onChange={(e) => { const l = [...productsList]; l[index].price = e.target.value; setProductsList(l); }} className="w-full px-3 py-2 border rounded-lg" />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 mb-1">Description</label>
                                            <textarea value={product.description || ''} onChange={(e) => { const l = [...productsList]; l[index].description = e.target.value; setProductsList(l); }} className="w-full px-3 py-2 border rounded-lg h-16 resize-none" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex justify-end pt-6">
                    <button type="submit" disabled={loading} className="bg-sky-500 text-white px-8 py-3 rounded-xl font-bold hover:bg-sky-600 transition shadow flex items-center gap-2">
                        <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditSiteForm;
