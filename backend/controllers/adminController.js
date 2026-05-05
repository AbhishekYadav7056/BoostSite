import User from '../models/User.js';
import Business from '../models/Business.js';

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
                    businessName: userBusiness.businessName,
                    domainName: userBusiness.domainName,
                    updatesCount: userBusiness.updates ? userBusiness.updates.length : 0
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
