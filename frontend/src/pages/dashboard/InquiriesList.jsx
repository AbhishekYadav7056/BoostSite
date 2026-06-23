import React, { useState } from 'react';
import axios from 'axios';
import { FiMessageSquare, FiTrash2, FiMail, FiPhone, FiClock, FiCheckCircle } from 'react-icons/fi';

const InquiriesList = ({ businessData, refreshData }) => {
    const inquiries = businessData?.inquiries || [];
    
    // Sort inquiries by date (newest first)
    const sortedInquiries = [...inquiries].sort((a, b) => new Date(b.date) - new Date(a.date));

    const handleDelete = async (inquiryId) => {
        if (!window.confirm("Are you sure you want to delete this inquiry?")) return;
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:5000/api/business/inquiries/${inquiryId}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            await refreshData();
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete inquiry.");
        }
    };

    const toggleStatus = async (inquiryId, currentStatus) => {
        const newStatus = currentStatus === 'unread' ? 'read' : 'unread';
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/business/inquiries/${inquiryId}/status`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true
            });
            await refreshData();
        } catch (error) {
            console.error("Status update failed", error);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 bg-white rounded-xl border border-gray-100 shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FiMessageSquare className="text-blue-500" /> Customer Queries
            </h2>

            {sortedInquiries.length === 0 ? (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                    <div className="text-6xl mb-4 text-gray-300">📬</div>
                    <h3 className="text-xl font-bold text-gray-700 mb-2">No queries yet</h3>
                    <p className="text-gray-500">When customers contact you from your website, their messages will appear here.</p>
                </div>
            ) : (
                <div className="grid gap-4">
                    {sortedInquiries.map((inq) => (
                        <div 
                            key={inq._id} 
                            className={`p-5 rounded-2xl border transition-all ${inq.status === 'unread' ? 'border-blue-200 bg-blue-50/30' : 'border-gray-100 bg-white hover:border-gray-200 hover:shadow-sm'}`}
                        >
                            <div className="flex flex-col md:flex-row justify-between gap-4">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="text-lg font-bold text-gray-900">{inq.name}</h3>
                                        {inq.status === 'unread' && (
                                            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded-full">NEW</span>
                                        )}
                                        <span className="text-xs text-gray-500 flex items-center gap-1">
                                            <FiClock /> 
                                            {new Date(inq.date).toLocaleDateString("en-GB", {
                                                day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                                            })}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 font-medium mb-4">
                                        <a href={`mailto:${inq.email}`} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                                            <FiMail /> {inq.email}
                                        </a>
                                        {inq.phone && (
                                            <a href={`tel:${inq.phone}`} className="flex items-center gap-1 hover:text-blue-600 transition-colors">
                                                <FiPhone /> {inq.phone}
                                            </a>
                                        )}
                                    </div>
                                    <div className="bg-white p-4 rounded-xl border border-gray-100 text-gray-700 whitespace-pre-wrap shadow-sm">
                                        {inq.message}
                                    </div>
                                </div>
                                <div className="flex md:flex-col justify-end md:justify-start gap-2 shrink-0">
                                    <button 
                                        onClick={() => toggleStatus(inq._id, inq.status)}
                                        className={`p-2 rounded-lg border font-medium text-sm flex items-center justify-center gap-2 transition-all ${inq.status === 'unread' ? 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50' : 'bg-gray-100 border-transparent text-gray-500 hover:bg-gray-200'}`}
                                        title={inq.status === 'unread' ? "Mark as Read" : "Mark as Unread"}
                                    >
                                        <FiCheckCircle className={inq.status === 'read' ? 'text-green-500' : ''} />
                                        <span className="md:hidden xl:inline">{inq.status === 'unread' ? 'Mark Read' : 'Read'}</span>
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(inq._id)}
                                        className="p-2 rounded-lg border border-red-100 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-200 font-medium text-sm flex items-center justify-center gap-2 transition-all"
                                    >
                                        <FiTrash2 />
                                        <span className="md:hidden xl:inline">Delete</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default InquiriesList;
