const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
require('dotenv').config();

const app = express(); // ✅ app must be defined before use()

// Middleware
app.use(cors());
app.use(express.json({ limit: '20mb' }));// or '10mb' if needed
app.use(express.urlencoded({ extended: true, limit: '20mb' })); 


// Routes (after app is defined)
const taskRoutes = require('./routes/taskRoutes');
const authRoutes = require('./routes/auth'); // adjust path as needed
const reminderRoutes = require('./routes/reminderRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoute');
const diaryRoutes = require('./routes/diaryRoute');

app.use('/api/tasks', taskRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/reminders', reminderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/diary', diaryRoutes);

// Basic test route
app.get('/', (req, res) => {
  res.send('API is running...');
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

require('./cron/cronReminderScheduler'); // ⏰ Start reminder checking job
require('./cron/cronTaskScheduler');

