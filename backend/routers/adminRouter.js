import express from 'express';
import { 
    getDashboardStats, 
    getAllUsers, 
    adminCreateBusiness, 
    toggleBusinessLive,
    getSettings, 
    updateSettings 
} from '../controllers/adminController.js';
import { protect, adminProtect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/settings/public', getSettings); // Publicly accessible but still through admin router? No, better move it.

router.use(protect);

router.get('/stats', adminProtect, getDashboardStats);
router.get('/users', adminProtect, getAllUsers);
router.post('/business', adminProtect, adminCreateBusiness);
router.put('/business/toggle-live/:businessId', adminProtect, toggleBusinessLive);
router.get('/settings', adminProtect, getSettings);
router.put('/settings', adminProtect, upload.single('qrCodeImage'), updateSettings);

export default router;
