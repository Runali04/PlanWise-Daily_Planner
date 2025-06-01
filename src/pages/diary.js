import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';
import './diary.css';

function Diary() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [content, setContent] = useState('');
  const [mood, setMood] = useState('');
  const token = localStorage.getItem('token');

  const formattedDate = selectedDate.toISOString().split('T')[0];

  const moodClassMap = {
    '😃': 'happy',
    '😐': 'neutral',
    '😢': 'sad',
    '😡': 'angry',
    '🥰': 'loved'
  };

  useEffect(() => {
    const fetchDiary = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/diary/${formattedDate}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data) {
          setContent(res.data.content || '');
          setMood(res.data.mood || '');
        } else {
          setContent('');
          setMood('');
        }
      } catch (err) {
        console.error('Failed to fetch diary entry', err.response?.status, err.message);
        toast.error('Could not load diary. Login might be required.');
      }
    };

    fetchDiary();
  }, [formattedDate, token]);

  const handleSave = async () => {
    if (!content.trim()) return toast.warn("Can't save empty diary");

    try {
      await axios.post('http://localhost:5000/api/diary', {
        content,
        date: formattedDate,
        mood
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Diary saved!");
    } catch (err) {
      console.error("Failed to save diary:", err);
      toast.error("Failed to save diary");
    }
  };

  // ✅ Define handleReset before return
  const handleReset = async () => {
    const result = await Swal.fire({
      title: 'Clear Diary Entry?',
      text: 'This will erase unsaved text and mood.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Clear',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      setContent('');
      setMood('');
      toast.info('Form reset');
    }
  };

  return (
    <div className={`diary-container ${moodClassMap[mood] || ''}`}>
      <h1>📔 My Diary</h1>

      <div className="calendar-section">
        <label>Select Date:</label>
        <Calendar
          onChange={setSelectedDate}
          value={selectedDate}
          maxDate={new Date()}
        />
      </div>

      <div className="mood-selector">
        <label>Mood:</label>
        <div className="mood-options">
          {[{ emoji: '😃', label: 'Happy' },
            { emoji: '😐', label: 'Neutral' },
            { emoji: '😢', label: 'Sad' },
            { emoji: '😡', label: 'Angry' },
            { emoji: '🥰', label: 'Loved' }].map(({ emoji, label }) => (
            <span
              key={emoji}
              className={mood === emoji ? 'selected' : ''}
              data-label={label}
              onClick={() => setMood(emoji)}
            >
              {emoji}
            </span>
          ))}
        </div>
      </div>

      <textarea
        className="diary-text"
        placeholder="Write your thoughts here..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows="10"
      ></textarea>

      <div style={{ display: 'flex', gap: '10px' }}>
        <button className="save-button" onClick={handleSave}>💾 Save Entry</button>
        <button className="save-button" onClick={handleReset}>🧹 Reset</button>
      </div>

      <ToastContainer position="top-right" theme="colored" autoClose={2000} />
    </div>
  );
}

export default Diary;
