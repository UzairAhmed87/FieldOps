const express = require('express');
const { getAnalytics, getTechnicianAnalytics, getClientAnalytics } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();
router.get('/', protect, authorize('admin'), getAnalytics);
router.get('/technician', protect, authorize('technician'), getTechnicianAnalytics);
router.get('/client', protect, authorize('client'), getClientAnalytics);

module.exports = router;
