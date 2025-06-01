// models/reminder.js
const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  text: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  notified: {
    type: Boolean,
    default: false
  },
  earlyNotified: {
    type: Boolean,
    default: false
  },
  email: {
    type: String,
    required: true
  },
  repeat: {
    type: String,
    enum: ['once', 'daily', 'weekly'],
    default: 'once'
  }
  
}, {
  timestamps: true
});

module.exports = mongoose.model('Reminder', reminderSchema);
