const express = require('express');
const router = express.Router();
const Reminder = require('../models/reminder');
const verifyToken = require('../middleware/authMiddleware');

// 📌 Create a new reminder
router.post('/', verifyToken, async (req, res) => {
  try {
    const { text, date, time, email } = req.body;

    if (!text || !date || !time || !email) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const timeRegex = /^([0-1]\d|2[0-3]):([0-5]\d)$/;
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

    if (!dateRegex.test(date)) {
      return res.status(400).json({ message: 'Date must be in YYYY-MM-DD format' });
    }
    if (!timeRegex.test(time)) {
      return res.status(400).json({ message: 'Time must be in HH:mm 24-hour format' });
    }

    const reminder = new Reminder({
      user: req.user.id,
      text,
      date,
      time,
      email
    });

    await reminder.save();
    res.status(201).json(reminder);
  } catch (err) {
    console.error('Create Reminder Error:', err);
    res.status(500).json({ message: 'Failed to create reminder' });
  }
});

// 📌 Get all reminders
router.get('/', verifyToken, async (req, res) => {
  try {
    const reminders = await Reminder.find({ user: req.user.id });
    res.json(reminders);
  } catch (err) {
    console.error('Fetch Reminder Error:', err);
    res.status(500).json({ message: 'Failed to fetch reminders' });
  }
});

// 📌 Delete a reminder
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    if (reminder.user.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    await reminder.deleteOne();
    res.json({ message: 'Reminder deleted' });
  } catch (err) {
    console.error('Delete Reminder Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// 📌 Mark reminder as notified
router.patch('/:id/mark-notified', verifyToken, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    if (reminder.user.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    reminder.notified = true;
    await reminder.save();
    res.json(reminder);
  } catch (err) {
    console.error('Mark Notified Error:', err);
    res.status(500).json({ message: 'Failed to update reminder' });
  }
});

// 📌 Mark reminder as early-notified
router.patch('/:id/mark-early', verifyToken, async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id);
    if (!reminder) return res.status(404).json({ message: 'Reminder not found' });
    if (reminder.user.toString() !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

    reminder.earlyNotified = true; // ✅ fixed field name
    await reminder.save();
    res.json(reminder);
  } catch (err) {
    console.error('Mark Early Notified Error:', err);
    res.status(500).json({ message: 'Failed to update early notify flag' });
  }
});

module.exports = router;
