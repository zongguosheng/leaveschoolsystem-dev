import { Router } from 'express';
import checkoutController from '../controllers/checkoutController';

const router = Router();

// 办理退寝
router.post('/batch/:batchId/checkout', checkoutController.processCheckout);

export default router;
