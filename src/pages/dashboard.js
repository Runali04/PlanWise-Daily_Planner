// ✅ FIXED: Dashboard.js with useCallback to remove ESLint warnings
import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import './dashboard.css';
import Calendar from 'react-calendar';
import imageCompression from 'browser-image-compression';
import 'react-calendar/dist/Calendar.css';

const Dashboard = () => {
  const token = localStorage.getItem('token');
  const [profile, setProfile] = useState({ name: '', email: '', bio: '', avatar: '' });
  const [avatarPreview, setAvatarPreview] = useState('');
  const [weekly, setWeekly] = useState({ completed: 0, total: 0 });
  const [monthly, setMonthly] = useState({ completed: 0, total: 0 });
  const [reminders, setReminders] = useState([]);
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [motivationalQuote, setMotivationalQuote] = useState('');

  const fetchProfile = useCallback(async () => {
    const res = await axios.get('http://localhost:5000/api/users/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setProfile(res.data);
    setAvatarPreview(res.data.avatar);
  }, [token]);

  const fetchReminders = useCallback(async () => {
    const res = await axios.get('http://localhost:5000/api/reminders', {
      headers: { Authorization: `Bearer ${token}` }
    });
    setReminders(res.data);
  }, [token]);

  const fetchDashboardSummary = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/dashboard/summary', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });

      setWeekly(res.data.weekly);
      setMonthly(res.data.monthly);
    } catch (err) {
      console.error('Error fetching dashboard summary:', err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchReminders();
    fetchDashboardSummary();
  }, [fetchProfile, fetchReminders]);

  useEffect(() => {
    const quotes = [
      "Push yourself, because no one else is going to do it for you.",
      "Success is the sum of small efforts repeated daily.",
      "Progress over perfection — always.",
      "Discipline turns dreams into goals.",
      "You're doing better than you think. Keep going!"
    ];
    const random = Math.floor(Math.random() * quotes.length);
    setMotivationalQuote(quotes[random]);
  }, []);

  const handleSaveProfile = async () => {
    await axios.put('http://localhost:5000/api/users/me', profile, {
      headers: { Authorization: `Bearer ${token}` }
    });
    alert('Profile updated!');
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 512,
      useWebWorker: true,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      const base64 = await imageCompression.getDataUrlFromFile(compressedFile);
      setProfile({ ...profile, avatar: base64 });
      setAvatarPreview(base64);
    } catch (err) {
      console.error("❌ Avatar compression failed:", err);
    }
  };

  const weeklyProgress = weekly.total === 0 ? 0 : (weekly.completed / weekly.total) * 100;
  const monthlyProgress = monthly.total === 0 ? 0 : (monthly.completed / monthly.total) * 100;

  const groupReminders = (reminders) => {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const todayList = [];
    const tomorrowList = [];
    const laterList = [];

    reminders.forEach(r => {
      const reminderDate = new Date(`${r.date}T${r.time}`);
      const rDate = new Date(reminderDate.toDateString());

      if (rDate.getTime() === new Date(today.toDateString()).getTime()) {
        todayList.push(r);
      } else if (rDate.getTime() === new Date(tomorrow.toDateString()).getTime()) {
        tomorrowList.push(r);
      } else if (rDate > tomorrow) {
        laterList.push(r);
      }
    });

    return { todayList, tomorrowList, laterList };
  };

  const getReminderDates = () => reminders.map(r => new Date(r.date).toDateString());

  const exportToCSV = (data, filename) => {
    if (!data.length) return;

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    data.forEach(item => {
      const row = headers.map(field => `"${item[field] ?? ''}"`);
      csvRows.push(row.join(','));
    });

    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  };

  const { todayList, tomorrowList, laterList } = groupReminders(reminders);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Dashboard Overview</h2>
        <img src={avatarPreview || '/default-avatar.png'} className="top-avatar" alt="Avatar" />
      </div>

      <div className="summary-section">
        <div className="summary-card">Weekly Tasks: {weekly.total}</div>
        <div className="summary-card">Monthly Tasks: {monthly.total}</div>
        <div className="summary-card">Reminders: {reminders.length}</div>
      </div>

      <div className="progress-card">
        <h3>Weekly Task Completion</h3>
        <div className="progress-bar">
          <div className="progress" style={{ width: `${weeklyProgress}%` }}></div>
        </div>
        <p>{weeklyProgress.toFixed(0)}% Completed</p>
      </div>

      <div className="progress-card">
        <h3>Monthly Task Completion</h3>
        <div className="progress-bar">
          <div className="progress" style={{ width: `${monthlyProgress}%` }}></div>
        </div>
        <p>{monthlyProgress.toFixed(0)}% Completed</p>
      </div>

      <div className="calendar-section">
        <h3>📅 Calendar</h3>
        <Calendar
          value={calendarDate}
          onChange={setCalendarDate}
          tileClassName={({ date }) => {
            const reminderDates = getReminderDates();
            return reminderDates.includes(date.toDateString()) ? 'highlight-reminder' : null;
          }}
        />
      </div>

      <div className="reminder-section">
        <h3>⏰ Upcoming Reminders</h3>
        {todayList.length > 0 && (
          <>
            <h4>Today</h4>
            <ul>{todayList.map(r => <li key={r._id}>{r.text} – {r.time}</li>)}</ul>
          </>
        )}
        {tomorrowList.length > 0 && (
          <>
            <h4>Tomorrow</h4>
            <ul>{tomorrowList.map(r => <li key={r._id}>{r.text} – {r.time}</li>)}</ul>
          </>
        )}
        {laterList.length > 0 && (
          <>
            <h4>Later</h4>
            <ul>{laterList.map(r => <li key={r._id}>{r.text} – {r.date} at {r.time}</li>)}</ul>
          </>
        )}
      </div>

      <div className="export-section">
        <h3>📤 Export Data</h3>
        <button onClick={() => exportToCSV(reminders, 'reminders.csv')}>Export Reminders</button>
        <button onClick={async () => {
          const res = await axios.get('http://localhost:5000/api/tasks', {
            headers: { Authorization: `Bearer ${token}` }
          });
          exportToCSV(res.data, 'tasks.csv');
        }}>Export Tasks</button>
      </div>

      <div className="quote-section">
        <h3>🌟 Motivational Quote</h3>
        <p>{motivationalQuote}</p>
      </div>

      <div className="profile-section">
        <h3>👤 Your Profile</h3>
        <input type="text" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Your Name" />
        <textarea value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} placeholder="Bio / About You" />
        <input type="email" value={profile.email} readOnly />
        <input type="file" accept="image/*" onChange={handleAvatarChange} />
        {avatarPreview && <img src={avatarPreview} className="profile-preview" alt="Preview" />}
        <button onClick={handleSaveProfile}>Save Profile</button>
      </div>
    </div>
  );
};

export default Dashboard;
