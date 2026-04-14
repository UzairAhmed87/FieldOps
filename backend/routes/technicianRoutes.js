const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const {
  getTechnicians,
  onboardTechnician,
  updateTechnician
} = require('../controllers/technicianController');

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getTechnicians);
router.post('/onboard', authorize('admin'), onboardTechnician);
router.put('/:id', authorize('admin'), updateTechnician);

module.exports = router;
