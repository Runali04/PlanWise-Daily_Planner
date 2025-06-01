const Task = require('../models/Task');
const Reminder = require('../models/reminder');
const moment = require('moment');

// Utility to check if a date is within this week/month
const isWithinWeek = (date) => moment(date).isSame(new Date(), 'week');
const isWithinMonth = (date) => moment(date).isSame(new Date(), 'month');

exports.getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const tasks = await Task.find({ user: userId });
    const reminders = await Reminder.find({ userId });

    const weeklyTasks = tasks.filter(task => isWithinWeek(task.createdAt));
    const monthlyTasks = tasks.filter(task => isWithinMonth(task.createdAt));

    const weeklyCompleted = weeklyTasks.filter(task => task.completed).length;
    const monthlyCompleted = monthlyTasks.filter(task => task.completed).length;

    res.json({
      weekly: {
        total: weeklyTasks.length,
        completed: weeklyCompleted
      },
      monthly: {
        total: monthlyTasks.length,
        completed: monthlyCompleted
      },
      remindersCount: reminders.length
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
