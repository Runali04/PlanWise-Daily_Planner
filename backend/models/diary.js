
const mongoose = require('mongoose');

const diarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true // e.g., "2025-05-08"
  }
}, { timestamps: true });

module.exports = mongoose.model('Diary', diarySchema);
