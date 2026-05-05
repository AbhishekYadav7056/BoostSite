import Business from '../models/Business.js';
import { generateSEOKeywords } from '../utils/aiHelper.js';

// Get business details for the logged-in user (Dashboard)
export const getBusiness = async (req, res) => {
    try {
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) {
            return res.status(404).json({ message: 'Business not found' });
        }
        res.status(200).json(business);
    } catch (error) {
        console.error("Error fetching business:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Create or update business details
export const updateBusiness = async (req, res) => {
    try {
        const { businessName, category, domainName, logo, homeContent, aboutContent, productsContent, contactContent, footerContent, newUpdate } = req.body;
        
        console.log('--- UPDATE REQUEST RECEIVED ---');
        console.log('User ID:', req.user._id);
        console.log('Has newUpdate:', !!newUpdate, newUpdate?.title);
        console.log('Image size:', newUpdate?.image ? (newUpdate.image.length / 1024 / 1024).toFixed(2) + ' MB' : 'No image');

        // Validate image size (base64 images can exceed MongoDB's 16MB BSON limit)
        if (newUpdate?.image && newUpdate.image.length > 10 * 1024 * 1024) {
            return res.status(400).json({ message: 'Image too large. Please use an image under 5MB.' });
        }

        let business = await Business.findOne({ userId: req.user._id });

        if (business) {
            // Update basic info
            business.businessName = businessName || business.businessName;
            business.category = category || business.category;
            business.domainName = domainName || business.domainName;
            if (logo !== undefined) business.logo = logo;
            if (homeContent) business.homeContent = { ...business.homeContent, ...homeContent };
            if (aboutContent) business.aboutContent = { ...business.aboutContent, ...aboutContent };
            if (productsContent) business.productsContent = { ...business.productsContent, ...productsContent };
            if (contactContent) business.contactContent = { ...business.contactContent, ...contactContent };
            if (footerContent) business.footerContent = { ...business.footerContent, ...footerContent };
            
            // Handle new update post
            if (newUpdate && (newUpdate.title || newUpdate.description || newUpdate.image)) {
                let seoKeywords = [];
                try {
                    const aiResult = await generateSEOKeywords(newUpdate.title || '', newUpdate.description || '', business.businessName || '');
                    seoKeywords = aiResult.tags || [];
                    console.log('SEO Keywords generated:', seoKeywords);
                } catch (aiErr) {
                    console.error('AI keyword generation failed, using empty:', aiErr.message);
                    seoKeywords = [];
                }
                business.updates.push({
                    title: newUpdate.title || '',
                    description: newUpdate.description || '',
                    image: newUpdate.image || '',
                    seoKeywords: seoKeywords
                });
            }
            
            await business.save();
            console.log('--- BUSINESS UPDATED SUCCESSFULLY ---');
            return res.status(200).json({ message: 'Business updated successfully', business });
        } else {
            // Create
            business = new Business({
                userId: req.user._id,
                businessName,
                category,
                domainName,
                homeContent,
                aboutContent,
                footerContent,
                updates: []
            });

            if (newUpdate && (newUpdate.title || newUpdate.description || newUpdate.image)) {
                let seoKeywords = [];
                try {
                    const aiResult = await generateSEOKeywords(newUpdate.title || '', newUpdate.description || '', businessName || '');
                    seoKeywords = aiResult.tags || [];
                    console.log('SEO Keywords generated:', seoKeywords);
                } catch (aiErr) {
                    console.error('AI keyword generation failed, using empty:', aiErr.message);
                    seoKeywords = [];
                }
                business.updates.push({
                    title: newUpdate.title || '',
                    description: newUpdate.description || '',
                    image: newUpdate.image || '',
                    seoKeywords: seoKeywords
                });
            }

            await business.save();
            console.log('--- BUSINESS CREATED SUCCESSFULLY ---');
            return res.status(201).json({ message: 'Business created successfully', business });
        }
    } catch (error) {
        console.error('--- UPDATE ERROR ---');
        console.error('Error name:', error.name);
        console.error('Error message:', error.message);
        console.error('Full error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Get business by domain name (Public Site View)
export const getBusinessByDomain = async (req, res) => {
    try {
        const { domainName } = req.params;
        const business = await Business.findOne({ domainName });
        
        if (!business) {
            return res.status(404).json({ message: 'Website not found' });
        }
        
        res.status(200).json(business);
    } catch (error) {
        console.error("Error fetching site by domain:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Delete an update
export const deleteUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const business = await Business.findOne({ userId: req.user._id });
        
        if (!business) {
            return res.status(404).json({ message: 'Business not found' });
        }

        business.updates = business.updates.filter(update => update._id.toString() !== id);
        await business.save();

        res.status(200).json({ message: 'Update deleted successfully' });
    } catch (error) {
        console.error("Error deleting update:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// Edit an update (specifically SEO keywords)
export const editUpdate = async (req, res) => {
    try {
        const { id } = req.params;
        const { seoKeywords } = req.body;
        
        const business = await Business.findOne({ userId: req.user._id });
        
        if (!business) {
            return res.status(404).json({ message: 'Business not found' });
        }

        const updateIndex = business.updates.findIndex(update => update._id.toString() === id);
        
        if (updateIndex === -1) {
            return res.status(404).json({ message: 'Update not found' });
        }

        if (seoKeywords && Array.isArray(seoKeywords)) {
            business.updates[updateIndex].seoKeywords = seoKeywords;
        }

        await business.save();

        res.status(200).json({ message: 'Update modified successfully', update: business.updates[updateIndex] });
    } catch (error) {
        console.error("Error editing update:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};
