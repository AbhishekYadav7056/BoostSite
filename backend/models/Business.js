import mongoose from 'mongoose';

const BusinessSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    businessName: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        default: ''
    },
    domainName: {
        type: String,
        default: ''
    },
    logo: {
        type: String,
        default: 'https://via.placeholder.com/150x50?text=LOGO'
    },
    homeContent: {
        title: { type: String, default: 'Welcome to our business' },
        description: { type: String, default: 'We offer the best services.' },
        image: { type: String, default: '' }
    },
    aboutContent: {
        title: { type: String, default: 'About Us' },
        description: { type: String, default: 'Learn more about what we do.' },
        image: { type: String, default: '' }
    },
    productsContent: {
        title: { type: String, default: 'Our Products' },
        description: { type: String, default: 'Explore our top-quality products.' },
        image: { type: String, default: '' },
        productsList: {
            type: [{
                name: String,
                price: Number,
                image: String,
                description: String
            }],
            default: []
        }
    },
    contactContent: {
        title: { type: String, default: 'Contact Us' },
        description: { type: String, default: 'Get in touch with us for any inquiries.' },
        mapUrl: { type: String, default: 'https://www.google.com/maps/embed/v1/place?q=India&key=YOUR_API_KEY_PLACEHOLDER' }
    },
    footerContent: {
        address: { type: String, default: 'India' },
        phone: { type: String, default: '' },
        facebook: { type: String, default: '' },
        twitter: { type: String, default: '' },
        linkedin: { type: String, default: '' },
        pinterest: { type: String, default: '' },
        quickLinks: {
            type: [{ label: String, url: String }],
            default: [
                { label: 'Home', url: '#home' },
                { label: 'About Us', url: '#about' },
                { label: 'Services', url: '#services' },
                { label: 'Products', url: '#products' },
                { label: 'Contact Us', url: '#contact' }
            ]
        },
        ourServices: {
            type: [{ label: String, url: String }],
            default: [
                { label: 'Service 1', url: '#' },
                { label: 'Service 2', url: '#' },
                { label: 'Service 3', url: '#' }
            ]
        },
        ourProducts: {
            type: [{ label: String, url: String }],
            default: [
                { label: 'Product 1', url: '#' },
                { label: 'Product 2', url: '#' },
                { label: 'Product 3', url: '#' }
            ]
        }
    },
    updates: [
        {
            title: String,
            description: String,
            date: { type: Date, default: Date.now },
            image: String,
            seoKeywords: [String]
        }
    ],
    gallery: {
        type: [{
            url: String,
            title: String
        }],
        default: []
    },
    customPages: {
        type: [{
            title: String,
            slug: String,
            content: String,
            image: String,
            isActive: { type: Boolean, default: true }
        }],
        default: []
    },
    inquiries: {
        type: [{
            name: { type: String, required: true },
            email: { type: String, required: true },
            phone: String,
            message: { type: String, required: true },
            date: { type: Date, default: Date.now },
            status: { type: String, default: 'unread' }
        }],
        default: []
    },
    isLive: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['draft', 'pending', 'live'],
        default: 'draft'
    },
    planRequired: {
        type: Boolean,
        default: false
    },
    planName: {
        type: String,
        default: 'free'
    },
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'unpaid'],
        default: 'unpaid'
    },
    planActivatedAt: {
        type: Date
    },
    planExpiresAt: {
        type: Date
    },
    storeSettings: {
        upiId: { type: String, default: '' },
        qrCodeImage: { type: String, default: '' },
        bankName: { type: String, default: '' },
        accountName: { type: String, default: '' },
        accountNumber: { type: String, default: '' },
        ifscCode: { type: String, default: '' },
        isStoreActive: { type: Boolean, default: true }
    }
}, { timestamps: true });

export default mongoose.model('Business', BusinessSchema);
