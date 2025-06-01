
const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  saveDiaryEntry,
  getDiaryByDate,
  getAllDiaries,
  deleteDiary
} = require('../controllers/diaryController');

router.post('/', authMiddleware, saveDiaryEntry);
router.get('/:date', authMiddleware, getDiaryByDate);
router.get('/', authMiddleware, getAllDiaries);
router.delete('/:id', authMiddleware, deleteDiary);

module.exports = router;
