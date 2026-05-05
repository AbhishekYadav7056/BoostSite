import React, { useState } from 'react';
import axios from 'axios';
import { FiEdit2, FiSave, FiX } from 'react-icons/fi';

const UpdatesList = ({ businessData, refreshData }) => {
    const [editingId, setEditingId] = useState(null);
    const [editKeywords, setEditKeywords] = useState('');
    const [loading, setLoading] = useState(false);

    const handleEditClick = (update) => {
        setEditingId(update._id);
        setEditKeywords(update.seoKeywords ? update.seoKeywords.join(', ') : '');
    };

    const handleSave = async (id) => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const keywordsArray = editKeywords.split(',').map(k => k.trim()).filter(k => k);
            
            await axios.put(`http://localhost:5000/api/business/update/${id}`, { seoKeywords: keywordsArray }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            
            await refreshData();
            setEditingId(null);
            alert('SEO Tags updated successfully!');
        } catch (error) {
            console.error(error);
            alert('Failed to update SEO tags.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-black text-gray-800 mb-6 border-b pb-4">Manage Updates & SEO</h2>
            
            {(!businessData?.updates || businessData.updates.length === 0) ? (
                <div className="text-center py-12 text-gray-500">
                    No updates found. Create an update first to manage SEO tags.
                </div>
            ) : (
                <div className="space-y-6">
                    {businessData.updates.map(update => (
                        <div key={update._id} className="border border-gray-200 rounded-xl p-6 flex flex-col md:flex-row gap-6 bg-gray-50/50">
                            {update.image && (
                                <img src={update.image} alt="update" className="w-full md:w-48 h-32 object-cover rounded-lg" />
                            )}
                            <div className="flex-1">
                                <h3 className="text-lg font-bold text-gray-800 mb-1">{update.title}</h3>
                                <p className="text-sm text-gray-500 mb-4">{new Date(update.date).toLocaleDateString()}</p>
                                
                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">SEO Keywords</span>
                                        {editingId !== update._id && (
                                            <button onClick={() => handleEditClick(update)} className="text-sky-500 hover:text-sky-600 text-sm font-bold flex items-center gap-1">
                                                <FiEdit2 /> Edit Tags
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
                                                <button onClick={() => setEditingId(null)} className="px-4 py-2 text-gray-500 hover:text-gray-700 text-sm font-bold flex items-center gap-1">
                                                    <FiX /> Cancel
                                                </button>
                                                <button onClick={() => handleSave(update._id)} disabled={loading} className="px-4 py-2 bg-sky-500 text-white rounded-lg text-sm font-bold hover:bg-sky-600 flex items-center gap-1 shadow-sm disabled:opacity-50">
                                                    <FiSave /> {loading ? 'Saving...' : 'Save Tags'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-wrap gap-2">
                                            {update.seoKeywords?.length > 0 ? update.seoKeywords.map((kw, i) => (
                                                <span key={i} className="px-3 py-1 bg-sky-50 text-sky-700 text-xs font-bold rounded-full border border-sky-100">
                                                    {kw}
                                                </span>
                                            )) : (
                                                <span className="text-sm text-gray-400">No tags generated.</span>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UpdatesList;
