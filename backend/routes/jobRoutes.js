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

// Debug: check codes on a job (admin only)
router.get('/:id/codes', authorize('admin'), async (req, res) => {
  const Job = require('../models/Job');
  const job = await Job.findById(req.params.id).select('title status startCode endCode client');
  res.json(job);
});

module.exports = router;
