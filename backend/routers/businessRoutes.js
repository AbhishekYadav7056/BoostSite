import express from 'express';
import { getBusiness, updateBusiness, getBusinessByDomain, deleteUpdate, editUpdate } from '../controllers/businessController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/my-business', protect, getBusiness);
router.post('/update', protect, updateBusiness);
router.put('/update/:id', protect, editUpdate);
router.delete('/update/:id', protect, deleteUpdate);

router.get('/site/:domainName', getBusinessByDomain);

export default router;
