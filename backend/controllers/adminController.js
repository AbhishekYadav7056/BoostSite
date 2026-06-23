import User from '../models/User.js';
import Business from '../models/Business.js';
import Settings from '../models/Settings.js';

// Get Dashboard Statistics
export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const verifiedUsers = await User.countDocuments({ isVerified: true });
        const onboardedUsers = await User.countDocuments({ onboardingCompleted: true });
        const totalBusinesses = await Business.countDocuments();

        // Get recent signups
        const recentUsers = await User.find()
            .select('-password')
            .sort({ createdAt: -1 })
            .limit(5);

        res.status(200).json({
            stats: {
                totalUsers,
                verifiedUsers,
                onboardedUsers,
                totalBusinesses
            },
            recentUsers
        });
    } catch (error) {
        console.error("Error fetching admin stats:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Get All Users Data
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        
        // Also fetch business data to map it with users if needed
        const businesses = await Business.find();
        
        const enrichedUsers = users.map(user => {
            const userObj = user.toObject();
            const userBusiness = businesses.find(b => b.userId.toString() === user._id.toString());
            if (userBusiness) {
                userObj.businessData = {
                    id: userBusiness._id,
                    businessName: userBusiness.businessName,
                    domainName: userBusiness.domainName,
                    updatesCount: userBusiness.updates ? userBusiness.updates.length : 0,
                    isLive: userBusiness.isLive || false,
                    status: userBusiness.status || 'draft'
                };
            }
            return userObj;
        });

        res.status(200).json(enrichedUsers);
    } catch (error) {
        console.error("Error fetching all users:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Admin Create Business on behalf of user
export const adminCreateBusiness = async (req, res) => {
    try {
        const { userId, businessName, category, domainName } = req.body;
        
        if (!userId || !domainName) {
            return res.status(400).json({ message: 'User ID and Domain Name are required' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if business already exists
        let business = await Business.findOne({ userId });
        if (business) {
            return res.status(400).json({ message: 'Business already exists for this user' });
        }

        // Check if domain is taken
        const existingDomain = await Business.findOne({ domainName });
        if (existingDomain) {
            return res.status(400).json({ message: 'Domain name is already taken' });
        }

        business = new Business({
            userId,
            businessName: businessName || user.businessName || 'My Business',
            category: category || user.category || 'Other',
            domainName,
            homeContent: {},
            aboutContent: {},
            footerContent: {},
            updates: []
        });

        await business.save();

        // Update user onboarding status
        user.onboardingCompleted = true;
        // Optionally update user model with final businessName and category
        user.businessName = businessName || user.businessName;
        user.category = category || user.category;
        user.domain = domainName;
        await user.save();

        res.status(201).json({ message: 'Business setup completed successfully', business });
    } catch (error) {
        console.error("Error setting up business for user:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Toggle Business Live Status
export const toggleBusinessLive = async (req, res) => {
    try {
        const { businessId } = req.params;
        const business = await Business.findById(businessId);
        if (!business) {
            return res.status(404).json({ message: 'Business not found' });
        }

        business.isLive = !business.isLive;
        business.status = business.isLive ? 'live' : 'draft';
        await business.save();

        res.status(200).json({ 
            message: `Business status updated successfully to ${business.isLive ? 'Live' : 'Draft'}`, 
            business 
        });
    } catch (error) {
        console.error("Error toggling business live status:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Get Global Settings
export const getSettings = async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) {
            settings = await Settings.create({});
        }
        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Update Global Settings
export const updateSettings = async (req, res) => {
    try {
        const { upiId, bankName, accountNumber, ifscCode, supportEmail, supportPhone, razorpayKeyId } = req.body;
        
        let settings = await Settings.findOne();
        if (!settings) {
            settings = new Settings();
        }

        settings.upiId = upiId || settings.upiId;
        settings.bankName = bankName || settings.bankName;
        settings.accountNumber = accountNumber || settings.accountNumber;
        settings.ifscCode = ifscCode || settings.ifscCode;
        settings.supportEmail = supportEmail || settings.supportEmail;
        settings.supportPhone = supportPhone || settings.supportPhone;
        settings.razorpayKeyId = razorpayKeyId || settings.razorpayKeyId;

        if (req.file) {
            settings.qrCodeImage = `/uploads/paymentProofs/${req.file.filename}`;
        }

        await settings.save();
        res.status(200).json({ message: 'Settings updated successfully', settings });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
