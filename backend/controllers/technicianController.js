const User = require('../models/User');
const asyncHandler = require('../middleware/asyncHandler');

// Get all technicians (paginated, filterable)
exports.getTechnicians = asyncHandler(async (req, res) => {
  let query = { role: 'technician' };
  if (req.query.category) query.skills = req.query.category;
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } }
    ];
  }

  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const [technicians, total] = await Promise.all([
    User.find(query).populate('skills', 'name').skip(skip).limit(limit),
    User.countDocuments(query)
  ]);

  res.json({
    data: technicians,
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
    limit
  });
});

// Onboard a new technician
exports.onboardTechnician = asyncHandler(async (req, res) => {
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
});

// Update a technician
exports.updateTechnician = asyncHandler(async (req, res) => {
  const { name, email, skills } = req.body;
  const technician = await User.findByIdAndUpdate(
    req.params.id,
    { name, email, skills },
    { new: true, runValidators: true }
  );
  if (!technician) return res.status(404).json({ message: 'Technician not found' });
  res.json(technician);
});
