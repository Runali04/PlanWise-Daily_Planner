const express = require('express');
const router = express.Router();
const Task = require('../models/task');
const verifyToken = require('../middleware/authMiddleware.js');
const authMiddleware = require('../middleware/authMiddleware.js');

// Get all tasks for a user
router.get('/', verifyToken, async (req, res) => {
  const tasks = await Task.find({ user: req.user.id });
  res.json(tasks);
});

router.get('/secure-data', authMiddleware, (req, res) => {
  res.json({ message: 'You are authenticated', user: req.user });
});

// Add new task
router.post('/', verifyToken, async (req, res) => {
  const { title, description, dueDate, priority } = req.body;
  const task = new Task({
    user: req.user.id,
    title,
    description,
    dueDate,
    priority,
  });
  await task.save();
  res.status(201).json(task);
});

// Toggle completion
router.patch('/:id/toggle', verifyToken, async (req, res) => {
  console.log('✅ PATCH /:id/toggle hit:', req.params.id);

  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  if (task.user.toString() !== req.user.id)
    return res.status(403).json({ error: 'Unauthorized' });

  task.completed = !task.completed;
  await task.save();

  res.json(task);
});

// ✅ Updated: Update a task by ID
router.put('/:id', verifyToken, async (req, res) => {
  try {
    console.log('🛠️ PUT /api/tasks/:id hit:', req.params.id);
    console.log('🔐 User:', req.user);
    console.log('📦 Body:', req.body);

    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });

    if (task.user.toString() !== req.user.id)
      return res.status(403).json({ error: 'Unauthorized' });

    task.title = req.body.title || task.title;
    task.dueDate = req.body.dueDate || task.dueDate;
    task.priority = req.body.priority || task.priority;

    await task.save();
    res.json(task);
  } catch (error) {
    console.error('⚠️ Server error during update:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete a task by ID
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    if (task.user.toString() !== req.user.id)
      return res.status(403).json({ message: 'Unauthorized' });

    await task.deleteOne();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// 📊 Weekly and Monthly Progress
router.get('/progress', verifyToken, async (req, res) => {
  const now = new Date();

  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Start of the week (Sunday)

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1); // Start of month

  try {
    const [weekTasks, monthTasks] = await Promise.all([
      Task.find({ user: req.user.id, createdAt: { $gte: startOfWeek } }),
      Task.find({ user: req.user.id, createdAt: { $gte: startOfMonth } }),
    ]);

    const weeklyCompleted = weekTasks.filter(t => t.completed).length;
    const monthlyCompleted = monthTasks.filter(t => t.completed).length;

    res.json({
      weekly: { completed: weeklyCompleted, total: weekTasks.length },
      monthly: { completed: monthlyCompleted, total: monthTasks.length },
    });
  } catch (err) {
    console.error('Progress fetch error:', err);
    res.status(500).json({ message: 'Failed to fetch progress' });
  }
});


module.exports = router;
