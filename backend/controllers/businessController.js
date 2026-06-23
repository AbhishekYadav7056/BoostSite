import Business from '../models/Business.js';
import { generateSEOKeywords } from '../utils/aiHelper.js';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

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

        if (!business.isLive) {
            let isOwnerOrAdmin = false;
            const token = req.headers.authorization?.split(" ")[1];
            if (token) {
                try {
                    const decoded = jwt.verify(token, process.env.JWT_SECRET);
                    if (decoded.id === business.userId.toString()) {
                        isOwnerOrAdmin = true;
                    } else {
                        const user = await User.findById(decoded.id);
                        if (user && user.role === 'admin') isOwnerOrAdmin = true;
                    }
                } catch(e) {}
            }

            if (!isOwnerOrAdmin) {
                return res.status(403).json({ message: 'This website is currently under maintenance or not yet activated.' });
            }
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

// --- GALLERY CONTROLLERS ---

export const addGalleryImage = async (req, res) => {
    try {
        const { url, title } = req.body;
        if (!url) return res.status(400).json({ message: 'Image URL is required' });

        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        business.gallery.push({ url, title: title || 'Gallery Image' });
        await business.save();

        res.status(201).json({ message: 'Image added successfully', gallery: business.gallery });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const deleteGalleryImage = async (req, res) => {
    try {
        const { imageId } = req.params;
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        business.gallery = business.gallery.filter(img => img._id.toString() !== imageId);
        await business.save();

        res.status(200).json({ message: 'Image deleted successfully', gallery: business.gallery });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// --- CUSTOM PAGES CONTROLLERS ---

export const createCustomPage = async (req, res) => {
    try {
        const { title, slug, content, image, isActive } = req.body;
        if (!title || !slug) return res.status(400).json({ message: 'Title and Slug are required' });

        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        // Ensure unique slug
        if (business.customPages.some(p => p.slug === slug)) {
            return res.status(400).json({ message: 'A page with this slug already exists' });
        }

        business.customPages.push({ title, slug, content, image, isActive });
        await business.save();

        res.status(201).json({ message: 'Page created successfully', customPages: business.customPages });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const updateCustomPage = async (req, res) => {
    try {
        const { pageId } = req.params;
        const { title, slug, content, image, isActive } = req.body;
        
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        const pageIndex = business.customPages.findIndex(p => p._id.toString() === pageId);
        if (pageIndex === -1) return res.status(404).json({ message: 'Page not found' });

        // Update fields if provided
        if (title) business.customPages[pageIndex].title = title;
        if (slug) {
            // Check uniqueness if slug changed
            if (slug !== business.customPages[pageIndex].slug && business.customPages.some(p => p.slug === slug)) {
                return res.status(400).json({ message: 'A page with this slug already exists' });
            }
            business.customPages[pageIndex].slug = slug;
        }
        if (content !== undefined) business.customPages[pageIndex].content = content;
        if (image !== undefined) business.customPages[pageIndex].image = image;
        if (isActive !== undefined) business.customPages[pageIndex].isActive = isActive;

        await business.save();

        res.status(200).json({ message: 'Page updated successfully', customPages: business.customPages });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const deleteCustomPage = async (req, res) => {
    try {
        const { pageId } = req.params;
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        business.customPages = business.customPages.filter(p => p._id.toString() !== pageId);
        await business.save();

        res.status(200).json({ message: 'Page deleted successfully', customPages: business.customPages });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// --- INQUIRY CONTROLLERS ---

export const submitInquiry = async (req, res) => {
    try {
        const { domainName } = req.params;
        const { name, email, phone, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email, and message are required' });
        }

        const business = await Business.findOne({ domainName });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        business.inquiries.push({ name, email, phone, message });
        await business.save();

        res.status(201).json({ message: 'Your inquiry has been submitted successfully.' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const deleteInquiry = async (req, res) => {
    try {
        const { inquiryId } = req.params;
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        business.inquiries = business.inquiries.filter(inq => inq._id.toString() !== inquiryId);
        await business.save();

        res.status(200).json({ message: 'Inquiry deleted successfully', inquiries: business.inquiries });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const updateInquiryStatus = async (req, res) => {
    try {
        const { inquiryId } = req.params;
        const { status } = req.body;
        
        const business = await Business.findOne({ userId: req.user._id });
        if (!business) return res.status(404).json({ message: 'Business not found' });

        const inquiry = business.inquiries.find(inq => inq._id.toString() === inquiryId);
        if (!inquiry) return res.status(404).json({ message: 'Inquiry not found' });

        inquiry.status = status;
        await business.save();

        res.status(200).json({ message: 'Inquiry status updated', inquiries: business.inquiries });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

export const updateStoreSettings = async (req, res) => {
    try {
        const { id } = req.params;
        const business = await Business.findOne({ _id: id, userId: req.user._id });
        
        if (!business) {
            return res.status(404).json({ success: false, message: 'Business not found' });
        }

        const storeSettings = JSON.parse(req.body.storeSettings);
        
        business.storeSettings = {
            ...business.storeSettings,
            ...storeSettings
        };

        if (req.file) {
            business.storeSettings.qrCodeImage = `/uploads/paymentProofs/${req.file.filename}`;
        }

        await business.save();
        
        res.status(200).json({ success: true, business });
    } catch (error) {
        console.error("Store settings update error:", error);
        res.status(500).json({ success: false, message: 'Failed to update store settings' });
    }
};
