
const cron = require('node-cron');
const Reminder = require('../models/reminder');
const nodemailer = require('nodemailer');
const moment = require('moment');

// Set up transporter for emails
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Cron job to run every minute
cron.schedule('* * * * *', async () => {
  const now = moment();
  const currentTime = now.format('HH:mm');
  const todayDate = now.format('YYYY-MM-DD');
  const todayDay = now.format('dddd');

  console.log('⏰ Cron job running to check reminders...');

  try {
    const reminders = await Reminder.find();

    reminders.forEach(async (reminder) => {
      const { repeat, date, time, notified, email, text } = reminder;

      const shouldNotify =
        (repeat === 'once' && date === todayDate && time === currentTime && !notified) ||
        (repeat === 'daily' && time === currentTime) ||
        (repeat === 'weekly' && time === currentTime && moment(date).format('dddd') === todayDay);

      if (shouldNotify) {
        // Send email
        const mailOptions = {
          from: process.env.EMAIL_USER,
          to: email,
          subject: 'Reminder Alert',
          text: `⏰ Reminder: ${text} scheduled for ${date} at ${time}`,
        };

        await transporter.sendMail(mailOptions);
        console.log(`📨 Email sent to ${email} for reminder: ${text}`);

        // For 'once' reminders, mark them as notified
        if (repeat === 'once') {
          reminder.notified = true;
          await reminder.save();
        }
      }
    });
  } catch (err) {
    console.error('❌ Cron job error:', err);
  }
});
