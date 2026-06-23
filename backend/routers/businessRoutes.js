import express from 'express';
import { 
    getBusiness, updateBusiness, getBusinessByDomain, deleteUpdate, editUpdate,
    addGalleryImage, deleteGalleryImage,
    createCustomPage, updateCustomPage, deleteCustomPage,
    submitInquiry, deleteInquiry, updateInquiryStatus,
    updateStoreSettings
} from '../controllers/businessController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/my-business', protect, getBusiness);
router.post('/update', protect, updateBusiness);
router.put('/update/:id', protect, editUpdate);
router.delete('/update/:id', protect, deleteUpdate);
router.put('/:id/store-settings', protect, upload.single('qrCodeImage'), updateStoreSettings);

router.get('/site/:domainName', getBusinessByDomain);

// Gallery Routes
router.post('/gallery', protect, addGalleryImage);
router.delete('/gallery/:imageId', protect, deleteGalleryImage);

// Custom Pages Routes
router.post('/pages', protect, createCustomPage);
router.put('/pages/:pageId', protect, updateCustomPage);
router.delete('/pages/:pageId', protect, deleteCustomPage);

// Inquiries Routes
router.post('/site/:domainName/inquiry', submitInquiry); // Public route
router.delete('/inquiries/:inquiryId', protect, deleteInquiry);
router.put('/inquiries/:inquiryId/status', protect, updateInquiryStatus);

export default router;
