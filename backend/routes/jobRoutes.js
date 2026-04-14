const express = require('express');
const { createJob, getJobs, getJobById, assignJob, updateJobStatus, resendStartCode } = require('../controllers/jobController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', authorize('client', 'admin'), createJob);
router.patch('/:id/assign', authorize('admin'), assignJob);
router.patch('/:id/status', authorize('technician', 'admin'), updateJobStatus);
router.post('/:id/resend-start-code', authorize('technician', 'admin'), resendStartCode);

module.exports = router;
