const Job = require('../models/Job');
const User = require('../models/User');
const Notification = require('../models/Notification');

const genCode = () => String(Math.floor(100000 + Math.random() * 900000));

exports.createJob = async (req, res) => {
  try {
    const { title, description, category, location, scheduledDate, scheduledTime } = req.body;
    
    const job = await Job.create({
      title,
      description,
      category,
      client: req.user._id,
      location,
      scheduledDate,
      scheduledTime,
      activityHistory: [{
        status: 'pending',
        updatedBy: req.user._id,
        note: 'Job requested by client'
      }]
    });

    // Notify Admins (In a real app, you'd find all admins)
    // For MVP, just internal log or simple notification logic
    // Notify Admins
    const admin = await User.findOne({ role: 'admin' });
    if (admin) {
      await Notification.create({
        recipient: admin._id,
        title: 'New Job Request',
        message: `New job "${title}" has been requested.`,
        link: `/dashboard?tab=jobs&id=${job._id}`,
        type: 'new_request'
      });
    }

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.assignJob = async (req, res) => {
  try {
    const { technicianId, scheduledDate, scheduledTime } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ message: 'Job not found' });

    const targetDate = scheduledDate || job.scheduledDate;
    const targetTime = scheduledTime || job.scheduledTime;

    // Availability check
    const overlap = await Job.findOne({
      technician: technicianId,
      scheduledDate: targetDate,
      scheduledTime: targetTime,
      status: { $in: ['assigned', 'in-progress'] },
      _id: { $ne: job._id }
    });

    if (overlap) {
      return res.status(400).json({
        message: `Technician is already assigned to another job (${overlap.title}) at this time.`
      });
    }

    const startCode = genCode();

    job.technician = technicianId;
    job.status = 'assigned';
    job.scheduledDate = targetDate;
    job.scheduledTime = targetTime;
    job.startCode = startCode;

    job.activityHistory.push({
      status: 'assigned',
      updatedBy: req.user._id,
      note: `Assigned to technician at ${new Date().toLocaleTimeString()}`
    });

    await job.save();
    await job.updateOne({ $unset: { endCode: '' } }); // clear stale endCode

    // Notify technician
    await Notification.create({
      recipient: technicianId,
      title: 'New Job Assignment',
      message: `You have been assigned to "${job.title}" on ${new Date(targetDate).toLocaleDateString()} at ${targetTime}. Ask the client for the start code when you arrive.`,
      link: `/tasks`,
      type: 'job_assignment'
    });

    // Send start code to client
    const clientId = job.client._id || job.client; // handle both populated and raw
    await Notification.create({
      recipient: clientId,
      title: 'Technician Assigned — Start Code',
      message: `A technician has been assigned to "${job.title}". Your job start code is: ${startCode}. Share this with the technician when they arrive.`,
      type: 'job_code'
    });

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.resendStartCode = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('client', 'name');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (!job.startCode) return res.status(400).json({ message: 'No start code found for this job.' });

    const clientId = job.client._id || job.client;
    await Notification.create({
      recipient: clientId,
      title: 'Technician On The Way — Start Code Reminder',
      message: `The technician is arriving for "${job.title}". Your job start code is: ${job.startCode}. Share this with the technician when they arrive.`,
      type: 'job_code'
    });

    res.json({ message: 'Start code resent to client.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateJobStatus = async (req, res) => {
  try {
    const { status, code, note } = req.body;
    const job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Code-based verification
    if (status === 'in-progress') {
      if (!code || code !== job.startCode) {
        return res.status(403).json({ message: 'Invalid start code. Please ask the client for the correct code.' });
      }
      // Generate end code now and notify client
      const endCode = genCode();
      job.endCode = endCode;

      const clientId = job.client._id || job.client;
      await Notification.create({
        recipient: clientId,
        title: 'Job Started — End Code',
        message: `The technician has started work on "${job.title}". Your job completion code is: ${endCode}. Share this when the work is done.`,
        type: 'job_code'
      });
    }

    if (status === 'completed') {
      if (!code || code !== job.endCode) {
        return res.status(403).json({ message: 'Invalid end code. Please ask the client for the correct code.' });
      }
    }

    job.status = status;
    job.activityHistory.push({
      status,
      updatedBy: req.user._id,
      note: note || `Status updated to ${status}`
    });

    await job.save();

    // Clear codes after completion
    if (status === 'completed') {
      await job.updateOne({ $unset: { startCode: '', endCode: '' } });
    }

    // Notify client of status change
    const clientId = job.client._id || job.client;
    await Notification.create({
      recipient: clientId,
      title: 'Job Status Update',
      message: `Your job "${job.title}" is now ${status}.`,
      type: 'job_status'
    });

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getJobs = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'client') query.client = req.user._id;
    if (req.user.role === 'technician') query.technician = req.user._id;
    
    // Categorization filtering for admins
    if (req.user.role === 'admin' && req.query.category) {
      query.category = req.query.category;
    }

    const jobs = await Job.find(query)
      .populate('category')
      .populate('client', 'name email')
      .populate('technician', 'name email')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('category')
      .populate('client', 'name email')
      .populate('technician', 'name email')
      .populate('activityHistory.updatedBy', 'name role');

    if (!job) return res.status(404).json({ message: 'Job not found' });

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
