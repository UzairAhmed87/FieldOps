const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  link: String,
  read: {
    type: Boolean,
    default: false,
  },
  type: {
    type: String,
    enum: ['job_status', 'job_assignment', 'new_request', 'job_code'],
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
