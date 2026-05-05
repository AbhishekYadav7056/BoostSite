import express from 'express';
import { getDashboardStats, getAllUsers, adminCreateBusiness } from '../controllers/adminController.js';
import { protect, adminProtect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.use(adminProtect);

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.post('/business', adminCreateBusiness);

export default router;
