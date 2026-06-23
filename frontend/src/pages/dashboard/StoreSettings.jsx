import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiSave, FiUploadCloud } from 'react-icons/fi';

const StoreSettings = ({ businessData, setBusinessData }) => {
    const [loading, setLoading] = useState(false);
    const [settings, setSettings] = useState({
        upiId: '',
        bankName: '',
        accountName: '',
        accountNumber: '',
        ifscCode: '',
        isStoreActive: true
    });
    const [qrImage, setQrImage] = useState(null);
    const [qrPreview, setQrPreview] = useState(null);

    useEffect(() => {
        if (businessData?.storeSettings) {
            setSettings({
                upiId: businessData.storeSettings.upiId || '',
                bankName: businessData.storeSettings.bankName || '',
                accountName: businessData.storeSettings.accountName || '',
                accountNumber: businessData.storeSettings.accountNumber || '',
                ifscCode: businessData.storeSettings.ifscCode || '',
                isStoreActive: businessData.storeSettings.isStoreActive ?? true
            });
            if (businessData.storeSettings.qrCodeImage) {
                setQrPreview(`http://localhost:5000${businessData.storeSettings.qrCodeImage}`);
            }
        }
    }, [businessData]);

    const handleImageChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setQrImage(e.target.files[0]);
            setQrPreview(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('storeSettings', JSON.stringify(settings));
            if (qrImage) {
                formData.append('qrCodeImage', qrImage);
            }

            const token = localStorage.getItem('token');
            const res = await axios.put(`http://localhost:5000/api/business/${businessData._id}/store-settings`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'multipart/form-data'
                }
            });

            setBusinessData(res.data.business);
            alert("Store settings saved successfully!");
        } catch (error) {
            console.error(error);
            alert("Failed to save settings.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="mb-8 border-b pb-4">
                <h2 className="text-2xl font-black text-gray-800">Payment & Store Setup</h2>
                <p className="text-gray-500 mt-1">Configure how customers pay you when they buy products from your website.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="bg-sky-50 p-6 rounded-2xl border border-sky-100">
                    <h3 className="font-bold text-sky-800 mb-4 flex items-center gap-2">📱 Scan & Pay (QR Code)</h3>
                    <div className="flex flex-col md:flex-row gap-6 items-start">
                        <div className="w-full md:w-1/2">
                            <label className="block text-sm font-bold text-gray-700 mb-2">Upload Bank/UPI QR Code</label>
                            <div className="border-2 border-dashed border-sky-200 rounded-xl p-4 text-center bg-white hover:bg-sky-50 transition cursor-pointer relative">
                                <input type="file" onChange={handleImageChange} accept="image/*" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                                <FiUploadCloud className="mx-auto text-3xl text-sky-400 mb-2" />
                                <span className="text-sm text-sky-600 font-medium">Click to upload QR Code</span>
                            </div>
                        </div>
                        <div className="w-full md:w-1/2 flex justify-center">
                            {qrPreview ? (
                                <img src={qrPreview} alt="QR Code" className="w-32 h-32 object-contain border rounded-xl shadow-sm" />
                            ) : (
                                <div className="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-400 text-center p-2 border">No QR uploaded</div>
                            )}
                        </div>
                    </div>

                    <div className="mt-4">
                        <label className="block text-sm font-bold text-gray-700 mb-2">Your UPI ID (Optional)</label>
                        <input type="text" value={settings.upiId} onChange={(e) => setSettings({...settings, upiId: e.target.value})} placeholder="e.g. 9876543210@paytm" className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Bank Name</label>
                        <input type="text" value={settings.bankName} onChange={(e) => setSettings({...settings, bankName: e.target.value})} placeholder="e.g. HDFC Bank" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Account Holder Name</label>
                        <input type="text" value={settings.accountName} onChange={(e) => setSettings({...settings, accountName: e.target.value})} placeholder="As per bank records" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Account Number</label>
                        <input type="text" value={settings.accountNumber} onChange={(e) => setSettings({...settings, accountNumber: e.target.value})} placeholder="Enter Account Number" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">IFSC Code</label>
                        <input type="text" value={settings.ifscCode} onChange={(e) => setSettings({...settings, ifscCode: e.target.value})} placeholder="e.g. HDFC0001234" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none" />
                    </div>
                </div>

                <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-xl border">
                    <input type="checkbox" id="isStoreActive" checked={settings.isStoreActive} onChange={(e) => setSettings({...settings, isStoreActive: e.target.checked})} className="w-5 h-5 text-sky-500 rounded focus:ring-sky-500" />
                    <label htmlFor="isStoreActive" className="font-bold text-gray-700 cursor-pointer">Accept Orders (Store Active)</label>
                </div>

                <div className="pt-4 border-t flex justify-end">
                    <button type="submit" disabled={loading} className="px-8 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50">
                        {loading ? 'Saving...' : <><FiSave /> Save Payment Settings</>}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default StoreSettings;
