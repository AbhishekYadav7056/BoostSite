import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiCreditCard, FiLock } from 'react-icons/fi';
import axios from 'axios';

const Payment = ({ selectedPlan, businessData, onBack }) => {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [adminSettings, setAdminSettings] = useState(null);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/admin/settings/public');
                setAdminSettings(response.data);
            } catch (error) {
                console.error('Failed to fetch payment settings', error);
            }
        };
        fetchSettings();
    }, []);

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            const script = document.createElement("script");
            script.src = "https://checkout.razorpay.com/v1/checkout.js";
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handleRazorpayPayment = async () => {
        setLoading(true);
        const isLoaded = await loadRazorpay();

        if (!isLoaded) {
            alert("Razorpay SDK failed to load. Please check your connection.");
            setLoading(false);
            return;
        }

        try {
            const token = localStorage.getItem('token');
            // 1. Create Order
            const orderRes = await axios.post("http://localhost:5000/api/payments/create-order", {
                amount: selectedPlan.price,
                planName: selectedPlan.name,
                domainId: businessData._id,
                domainName: businessData.domainName
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            if (!orderRes.data.success) {
                alert("Order creation failed");
                setLoading(false);
                return;
            }

            const { order } = orderRes.data;

            // 2. Open Checkout
            const options = {
                key: adminSettings?.razorpayKeyId || "rzp_test_SniFJxT5rt0JyR",
                amount: order.amount,
                currency: order.currency,
                name: "Gotech",
                description: `Upgrade to ${selectedPlan.name} Plan`,
                image: "https://razorpay.com/favicon.png",
                order_id: order.id,
                handler: async function (response) {
                    try {
                        const verifyRes = await axios.post("http://localhost:5000/api/payments/verify-payment", {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            planName: selectedPlan.name,
                            domainId: businessData._id,
                            domainName: businessData.domainName,
                            amount: selectedPlan.price
                        }, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        if (verifyRes.data.success) {
                            setMessage('Payment Successful! Your site is now live.');
                            setTimeout(() => {
                                window.location.reload(); // Refresh to update dashboard state
                            }, 3000);
                        }
                    } catch (error) {
                        alert("Verification failed: " + error.message);
                    }
                },
                prefill: {
                    name: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).name : "",
                    email: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email : "",
                },
                theme: { color: "#0ea5e9" },
            };

            const paymentObject = new window.Razorpay(options);
            paymentObject.open();
        } catch (error) {
            console.error(error);
            alert("Error initiating payment: " + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (message) {
        return (
            <div className="max-w-2xl mx-auto p-12 text-center bg-white rounded-[40px] shadow-2xl border border-sky-100 animate-in fade-in zoom-in duration-500">
                <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <FiCheckCircle className="text-6xl text-green-500" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4">{message}</h2>
                <p className="text-gray-500 font-medium">You are being redirected to your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="max-w-xl mx-auto p-6">
            <button onClick={onBack} className="mb-8 text-gray-400 font-bold text-xs uppercase tracking-widest hover:text-sky-600 transition-colors flex items-center gap-2">
                ← Back to Pricing
            </button>

            <div className="bg-white p-10 rounded-[40px] shadow-2xl border border-gray-100 relative overflow-hidden">
                {/* Background Decor */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-sky-50 rounded-full -mr-16 -mt-16 blur-3xl opacity-50"></div>
                
                <div className="relative">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-sky-500 rounded-2xl flex items-center justify-center text-white text-xl shadow-lg shadow-sky-200">
                            <FiCreditCard />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black text-gray-900">Secure Checkout</h2>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Powered by Razorpay</p>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-3xl mb-8 border border-slate-100">
                        <div className="flex justify-between items-center mb-4">
                            <span className="text-slate-500 font-bold text-sm">Selected Plan</span>
                            <span className="px-3 py-1 bg-sky-100 text-sky-600 rounded-lg text-xs font-black uppercase tracking-wider">{selectedPlan?.name}</span>
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t border-slate-200">
                            <span className="text-slate-900 font-black text-lg">Total Payable</span>
                            <span className="text-3xl font-black text-slate-900">₹{selectedPlan?.price}</span>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <button 
                            onClick={handleRazorpayPayment}
                            disabled={loading}
                            className="w-full py-5 bg-sky-500 hover:bg-sky-600 text-white font-black rounded-2xl shadow-xl shadow-sky-200 transition-all flex items-center justify-center gap-3 transform active:scale-95 disabled:opacity-50 disabled:active:scale-100"
                        >
                            {loading ? (
                                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>Pay ₹{selectedPlan?.price} Now</>
                            )}
                        </button>

                        <div className="flex items-center justify-center gap-2 text-gray-400">
                            <FiLock className="text-xs" />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Secure 256-bit SSL Encryption</span>
                        </div>
                    </div>

                    <div className="mt-10 pt-8 border-t border-gray-50 flex items-center justify-center gap-8 grayscale opacity-50">
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Mastercard-logo.svg/1280px-Mastercard-logo.svg.png" className="h-6" alt="Mastercard" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" className="h-4" alt="Visa" />
                        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/UPI-Logo-vector.svg/1200px-UPI-Logo-vector.svg.png" className="h-4" alt="UPI" />
                    </div>
                </div>
            </div>
            
            <p className="mt-8 text-center text-xs text-gray-400 font-medium px-6">
                By completing the payment, you agree to our Terms of Service and Privacy Policy. Your site will be activated immediately upon successful transaction.
            </p>
        </div>
    );
};

export default Payment;
