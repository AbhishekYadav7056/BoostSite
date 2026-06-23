import React, { useState } from 'react';
import axios from 'axios';
import { FiTrash2, FiUploadCloud, FiImage } from 'react-icons/fi';

const EditGallery = ({ businessData, refreshData }) => {
    const [uploading, setUploading] = useState(false);
    const [title, setTitle] = useState('');

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('File is too large. Please select an image under 5MB.');
            return;
        }

        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = async () => {
            const base64data = reader.result;
            await handleUpload(base64data);
        };
    };

    const handleUpload = async (base64Image) => {
        setUploading(true);
        try {
            const token = localStorage.getItem("token");
            await axios.post('http://localhost:5000/api/business/gallery', {
                url: base64Image,
                title: title || 'Gallery Image'
            }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            setTitle('');
            await refreshData();
        } catch (error) {
            console.error("Upload failed", error);
            alert("Failed to upload image.");
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (imageId) => {
        if (!window.confirm("Are you sure you want to delete this image?")) return;
        
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:5000/api/business/gallery/${imageId}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            await refreshData();
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete image.");
        }
    };

    const gallery = businessData?.gallery || [];

    return (
        <div className="max-w-6xl mx-auto p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FiImage className="text-blue-500" /> Manage Gallery
            </h2>

            {/* Upload Section */}
            <div className="mb-10 p-6 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                <div className="max-w-md mx-auto flex flex-col items-center text-center">
                    <FiUploadCloud className="text-5xl text-blue-400 mb-4" />
                    <h3 className="text-lg font-bold text-gray-700 mb-2">Upload New Image</h3>
                    <p className="text-sm text-gray-500 mb-6">Supports JPG, PNG, WEBP (Max 5MB)</p>
                    
                    <input 
                        type="text" 
                        placeholder="Image Title (Optional)" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full mb-4 px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-400 focus:outline-none"
                    />
                    
                    <label className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 cursor-pointer transition-all ${uploading ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'}`}>
                        <span>{uploading ? 'Uploading...' : 'Browse Image'}</span>
                        <input 
                            type="file" 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handleImageChange}
                            disabled={uploading}
                        />
                    </label>
                </div>
            </div>

            {/* Gallery Grid */}
            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">Your Photos ({gallery.length})</h3>
                {gallery.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-100 text-gray-500">
                        No images in your gallery. Upload one above!
                    </div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {gallery.map((img) => (
                            <div key={img._id} className="group relative rounded-xl overflow-hidden border border-gray-200 bg-gray-50 aspect-square shadow-sm hover:shadow-md transition-all">
                                <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                    <p className="text-white font-medium text-sm truncate">{img.title}</p>
                                    <button 
                                        onClick={() => handleDelete(img._id)}
                                        className="absolute top-3 right-3 bg-red-500/90 text-white p-2 rounded-lg hover:bg-red-600 transition-colors shadow-lg backdrop-blur-sm"
                                        title="Delete Image"
                                    >
                                        <FiTrash2 />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default EditGallery;
