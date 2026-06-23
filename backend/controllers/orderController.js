import CustomerOrder from '../models/CustomerOrder.js';
import Business from '../models/Business.js';

// Public route: Customer submits an order from the dynamic website
export const submitCustomerOrder = async (req, res) => {
    try {
        const { domainName } = req.params;
        const { customerName, customerEmail, customerPhone, shippingAddress, items, totalAmount, transactionId } = req.body;

        const business = await Business.findOne({ domainName });
        if (!business) {
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Payment proof is required' });
        }

        const newOrder = await CustomerOrder.create({
            businessId: business._id,
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            items: JSON.parse(items), // Expected as JSON string from form-data
            totalAmount: Number(totalAmount),
            transactionId,
            paymentProofImage: `/uploads/paymentProofs/${req.file.filename}`,
            status: 'pending'
        });

        res.status(201).json({ success: true, message: 'Order submitted successfully! Waiting for store verification.', order: newOrder });
    } catch (error) {
        console.error("Order submission error:", error);
        res.status(500).json({ success: false, message: 'Server error during order submission' });
    }
};

// Protected route: Business owner views their store orders
export const getStoreOrders = async (req, res) => {
    try {
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) {
            return res.status(404).json({ success: false, message: 'Business not found' });
        }

        const orders = await CustomerOrder.find({ businessId: business._id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch orders' });
    }
};

// Protected route: Business owner updates order status
export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        const business = await Business.findOne({ userId: req.user._id });
        if (!business) {
            return res.status(404).json({ success: false, message: 'Business not found' });
        }

        const order = await CustomerOrder.findOneAndUpdate(
            { _id: orderId, businessId: business._id },
            { status },
            { new: true }
        );

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        res.status(200).json({ success: true, message: `Order marked as ${status}`, order });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update order status' });
    }
};
