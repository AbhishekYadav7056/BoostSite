import React, { useState } from 'react';
import axios from 'axios';
import { FiFileText, FiPlus, FiTrash2, FiEdit2, FiCheck, FiX, FiToggleLeft, FiToggleRight } from 'react-icons/fi';

const EditPages = ({ businessData, refreshData }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [currentForm, setCurrentForm] = useState({
        _id: null,
        title: '',
        slug: '',
        content: '',
        image: '',
        isActive: true
    });
    const [uploadingImage, setUploadingImage] = useState(false);

    const pages = businessData?.customPages || [];

    const resetForm = () => {
        setCurrentForm({ _id: null, title: '', slug: '', content: '', image: '', isActive: true });
        setIsEditing(false);
    };

    const handleTitleChange = (e) => {
        const title = e.target.value;
        const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
        setCurrentForm({ ...currentForm, title, slug: currentForm._id ? currentForm.slug : slug });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            alert('File is too large. Please select an image under 5MB.');
            return;
        }

        setUploadingImage(true);
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onloadend = () => {
            setCurrentForm({ ...currentForm, image: reader.result });
            setUploadingImage(false);
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            if (currentForm._id) {
                // Update
                await axios.put(`http://localhost:5000/api/business/pages/${currentForm._id}`, currentForm, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
            } else {
                // Create
                await axios.post('http://localhost:5000/api/business/pages', currentForm, {
                    headers: { Authorization: `Bearer ${token}` },
                    withCredentials: true
                });
            }
            resetForm();
            await refreshData();
        } catch (error) {
            console.error("Save failed", error);
            alert(error.response?.data?.message || "Failed to save page.");
        }
    };

    const handleDelete = async (pageId) => {
        if (!window.confirm("Are you sure you want to delete this page?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:5000/api/business/pages/${pageId}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            await refreshData();
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete page.");
        }
    };

    const toggleStatus = async (page) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/business/pages/${page._id}`, { isActive: !page.isActive }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            await refreshData();
        } catch (error) {
            console.error("Toggle failed", error);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                    <FiFileText className="text-blue-500" /> Custom Pages
                </h2>
                {!isEditing && (
                    <button 
                        onClick={() => setIsEditing(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                    >
                        <FiPlus /> Add New Page
                    </button>
                )}
            </div>

            {isEditing ? (
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200 mb-8">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg text-gray-800">{currentForm._id ? 'Edit Page' : 'Create Page'}</h3>
                        <button onClick={resetForm} className="text-gray-500 hover:text-gray-700"><FiX size={24} /></button>
                    </div>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Page Title *</label>
                                <input 
                                    type="text" 
                                    required
                                    value={currentForm.title}
                                    onChange={handleTitleChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                    placeholder="e.g. Our Services"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">URL Slug *</label>
                                <input 
                                    type="text" 
                                    required
                                    value={currentForm.slug}
                                    onChange={(e) => setCurrentForm({ ...currentForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none bg-gray-100"
                                    placeholder="e.g. our-services"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Page Content *</label>
                            <textarea 
                                required
                                value={currentForm.content}
                                onChange={(e) => setCurrentForm({ ...currentForm, content: e.target.value })}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none min-h-[200px]"
                                placeholder="Write your page content here..."
                            ></textarea>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Featured Image (Optional)</label>
                            <div className="flex items-center gap-4">
                                {currentForm.image && (
                                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-200 shrink-0">
                                        <img src={currentForm.image} alt="Preview" className="w-full h-full object-cover" />
                                    </div>
                                )}
                                <label className="px-4 py-2 bg-white border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors">
                                    {uploadingImage ? 'Uploading...' : 'Choose Image'}
                                    <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} disabled={uploadingImage} />
                                </label>
                                {currentForm.image && (
                                    <button type="button" onClick={() => setCurrentForm({ ...currentForm, image: '' })} className="text-red-500 text-sm hover:underline">Remove</button>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <input 
                                type="checkbox" 
                                id="isActive" 
                                checked={currentForm.isActive}
                                onChange={(e) => setCurrentForm({ ...currentForm, isActive: e.target.checked })}
                                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                            />
                            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">Publish this page immediately</label>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
                            <button type="button" onClick={resetForm} className="px-6 py-2 text-gray-600 font-medium hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                            <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2">
                                <FiCheck /> Save Page
                            </button>
                        </div>
                    </form>
                </div>
            ) : null}

            {/* List of Pages */}
            {!isEditing && (
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-200 bg-gray-50">
                                <th className="py-3 px-4 text-sm font-bold text-gray-600">Page Name</th>
                                <th className="py-3 px-4 text-sm font-bold text-gray-600">URL Slug</th>
                                <th className="py-3 px-4 text-sm font-bold text-gray-600">Status</th>
                                <th className="py-3 px-4 text-sm font-bold text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pages.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="py-8 text-center text-gray-500">
                                        No custom pages found. Create your first page!
                                    </td>
                                </tr>
                            ) : (
                                pages.map(page => (
                                    <tr key={page._id} className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors">
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                {page.image ? (
                                                    <img src={page.image} alt={page.title} className="w-8 h-8 rounded object-cover" />
                                                ) : (
                                                    <div className="w-8 h-8 rounded bg-gray-200 flex items-center justify-center text-gray-400"><FiFileText /></div>
                                                )}
                                                <span className="font-medium text-gray-800">{page.title}</span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-500">/{page.slug}</td>
                                        <td className="py-3 px-4">
                                            <button 
                                                onClick={() => toggleStatus(page)} 
                                                className={`flex items-center gap-1 text-sm font-medium px-2 py-1 rounded ${page.isActive ? 'text-green-600 bg-green-50' : 'text-gray-500 bg-gray-100'}`}
                                            >
                                                {page.isActive ? <FiToggleRight size={18} /> : <FiToggleLeft size={18} />}
                                                {page.isActive ? 'Active' : 'Draft'}
                                            </button>
                                        </td>
                                        <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => {
                                                        setCurrentForm(page);
                                                        setIsEditing(true);
                                                    }}
                                                    className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <FiEdit2 />
                                                </button>
                                                <button 
                                                    onClick={() => handleDelete(page._id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <FiTrash2 />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default EditPages;
