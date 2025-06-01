
const cron = require('node-cron');
const Task = require('../models/Task');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

cron.schedule('*/5 * * * *', async () => {
  console.log("🔄 Cron job: Checking tasks for email reminders and overdue status");

  const now = new Date();
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour for production
  // const oneHourLater = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Uncomment for testing

  console.log("🕒 Now:", now.toISOString());
  console.log("🕒 +1hr:", oneHourLater.toISOString());

  try {
    const tasks = await Task.find({
      completed: false,
      notified: false,
      dueDate: { $lte: oneHourLater, $gte: now }
    }).populate('user');

    console.log(`📋 Found ${tasks.length} task(s) due soon.`);

    for (const task of tasks) {
      if (task.user && task.user.email) {
        try {
          await sendEmail({
            to: task.user.email,
            subject: `⏰ Task Reminder: ${task.title}`,
            text: `Hi ${task.user.name || ''},\n\nYour task "${task.title}" is due at ${task.dueDate}.`
          });
          task.notified = true;
          await task.save();
          console.log(`✅ Email sent to ${task.user.email} for task "${task.title}"`);
        } catch (err) {
          console.error(`❌ Failed to send email for task "${task.title}" to ${task.user.email}:`, err.message);
        }
      } else {
        console.warn(`⚠️ Task "${task.title}" has no valid user or email.`);
      }
    }

    // Mark overdue tasks
    const overdueResult = await Task.updateMany(
      { completed: false, dueDate: { $lt: now }, overdue: false },
      { $set: { overdue: true } }
    );

    if (overdueResult.modifiedCount > 0) {
      console.log(`⚠️ Marked ${overdueResult.modifiedCount} task(s) as overdue.`);
    }

    console.log("✅ Cron check complete.");
  } catch (err) {
    console.error("❌ Error in task cron job:", err);
  }
});
