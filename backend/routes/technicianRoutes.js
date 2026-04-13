const express = require('express');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

// Get all technicians (filtered by category if provided)
router.get('/', authorize('admin'), async (req, res) => {
  try {
    let query = { role: 'technician' };
    if (req.query.category) {
      query.skills = req.query.category;
    }
    const technicians = await User.find(query).populate('skills', 'name');
    res.json(technicians);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin can register/onboard a technician
router.post('/onboard', authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, skills } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'User already exists' });

    const technician = await User.create({
      name,
      email,
      password,
      role: 'technician',
      skills
    });

    res.status(201).json(technician);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin can update a technician
router.put('/:id', authorize('admin'), async (req, res) => {
  try {
    const { name, email, skills } = req.body;
    const technician = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, skills },
      { new: true, runValidators: true }
    );
    if (!technician) return res.status(404).json({ message: 'Technician not found' });
    res.json(technician);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
