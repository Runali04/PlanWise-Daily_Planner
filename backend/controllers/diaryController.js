
const Diary = require('../models/diary');

// Create or update diary entry
exports.saveDiaryEntry = async (req, res) => {
  const { content, date } = req.body;
  const userId = req.user._id;

  try {
    let entry = await Diary.findOne({ user: userId, date });

    if (entry) {
      entry.content = content;
      await entry.save();
    } else {
      entry = await Diary.create({ user: userId, content, date });
    }

    res.status(200).json(entry);
  } catch (err) {
    res.status(500).json({ message: 'Error saving diary entry', error: err.message });
  }
};

// Get diary entry by date
exports.getDiaryByDate = async (req, res) => {
  const { date } = req.params;
  const userId = req.user._id;

  try {
    const entry = await Diary.findOne({ user: userId, date });
    res.status(200).json(entry || {});
  } catch (err) {
    res.status(500).json({ message: 'Error fetching diary entry', error: err.message });
  }
};

// Get all diary entries
exports.getAllDiaries = async (req, res) => {
  const userId = req.user._id;

  try {
    const entries = await Diary.find({ user: userId }).sort({ date: -1 });
    res.status(200).json(entries);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching diary entries', error: err.message });
  }
};

// Delete a diary entry
exports.deleteDiary = async (req, res) => {
  const { id } = req.params;
  const userId = req.user._id;

  try {
    await Diary.deleteOne({ _id: id, user: userId });
    res.status(200).json({ message: 'Diary entry deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting diary entry', error: err.message });
  }
};
