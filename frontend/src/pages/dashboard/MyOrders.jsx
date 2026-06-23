import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FiPackage, FiCheck, FiTruck, FiX } from 'react-icons/fi';

const MyOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('http://localhost:5000/api/orders/my-orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(res.data.orders);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (orderId, newStatus) => {
        if (!window.confirm(`Mark this order as ${newStatus}?`)) return;
        try {
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/orders/${orderId}/status`, { status: newStatus }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchOrders(); // Refresh
        } catch (error) {
            alert('Failed to update status');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading orders...</div>;

    return (
        <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
            <div className="mb-8 border-b pb-4 flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-black text-gray-800">Customer Orders</h2>
                    <p className="text-gray-500 mt-1">Manage incoming orders from your website.</p>
                </div>
                <div className="bg-sky-50 text-sky-600 px-4 py-2 rounded-lg font-bold">
                    Total Orders: {orders.length}
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <FiPackage className="mx-auto text-4xl text-gray-300 mb-3" />
                    <h3 className="text-gray-500 font-bold">No Orders Yet</h3>
                    <p className="text-sm text-gray-400 mt-1">When customers buy from your store, their orders will appear here.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {orders.map((order) => (
                        <div key={order._id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                            <div className="flex flex-col lg:flex-row justify-between gap-6">
                                
                                {/* Order Info */}
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono bg-gray-100 px-2 py-1 rounded text-gray-600">ID: {order._id.slice(-8)}</span>
                                        <span className={`text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full ${
                                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                            order.status === 'verified' ? 'bg-blue-100 text-blue-700' :
                                            order.status === 'shipped' ? 'bg-green-100 text-green-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {order.status}
                                        </span>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-gray-400 text-xs font-bold uppercase mb-1">Customer</p>
                                            <p className="font-bold text-gray-800">{order.customerName}</p>
                                            <p className="text-gray-600">{order.customerPhone}</p>
                                            <p className="text-gray-500 text-xs">{order.customerEmail}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-400 text-xs font-bold uppercase mb-1">Shipping Address</p>
                                            <p className="text-gray-700">{order.shippingAddress}</p>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-gray-400 text-xs font-bold uppercase mb-2">Items</p>
                                        <ul className="space-y-1 text-sm">
                                            {order.items.map((item, idx) => (
                                                <li key={idx} className="flex justify-between border-b border-gray-200 last:border-0 pb-1 last:pb-0">
                                                    <span className="text-gray-700">{item.quantity}x {item.name}</span>
                                                    <span className="font-bold text-gray-900">₹{item.price}</span>
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-3 pt-3 border-t flex justify-between font-black text-gray-900">
                                            <span>Total Amount</span>
                                            <span className="text-lg text-sky-600">₹{order.totalAmount}</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Proof & Actions */}
                                <div className="w-full lg:w-72 bg-sky-50 rounded-xl p-5 border border-sky-100 flex flex-col items-center">
                                    <p className="text-sky-800 text-xs font-bold uppercase mb-3">Payment Proof</p>
                                    <a href={`http://localhost:5000${order.paymentProofImage}`} target="_blank" rel="noreferrer" className="block w-full h-32 bg-white rounded-lg border overflow-hidden mb-3 hover:opacity-80 transition cursor-pointer">
                                        <img src={`http://localhost:5000${order.paymentProofImage}`} alt="Proof" className="w-full h-full object-cover" />
                                    </a>
                                    <p className="text-xs font-mono text-gray-500 break-all text-center mb-4">Txn: {order.transactionId}</p>

                                    <div className="w-full space-y-2 mt-auto">
                                        {order.status === 'pending' && (
                                            <>
                                                <button onClick={() => handleUpdateStatus(order._id, 'verified')} className="w-full py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2">
                                                    <FiCheck /> Verify Payment
                                                </button>
                                                <button onClick={() => handleUpdateStatus(order._id, 'cancelled')} className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-bold rounded-lg flex items-center justify-center gap-2">
                                                    <FiX /> Reject Order
                                                </button>
                                            </>
                                        )}
                                        {order.status === 'verified' && (
                                            <button onClick={() => handleUpdateStatus(order._id, 'shipped')} className="w-full py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold rounded-lg flex items-center justify-center gap-2">
                                                <FiTruck /> Mark Shipped
                                            </button>
                                        )}
                                    </div>
                                </div>

                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyOrders;
