import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, default: 1 }
});

const CustomerOrderSchema = new mongoose.Schema({
    businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    items: [OrderItemSchema],
    totalAmount: { type: Number, required: true },
    transactionId: { type: String, required: true },
    paymentProofImage: { type: String, required: true },
    status: { type: String, enum: ['pending', 'verified', 'shipped', 'cancelled'], default: 'pending' },
    notes: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('CustomerOrder', CustomerOrderSchema);
