import React, { useState, useEffect, useCallback } from 'react'; // ✅ include useCallback
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import 'react-toastify/dist/ReactToastify.css';
import { FaBell, FaTrash } from 'react-icons/fa';

function Reminders() {
  const [reminders, setReminders] = useState([]);
  const [text, setText] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [repeat, setRepeat] = useState('once');
  const token = localStorage.getItem('token');
  const email = localStorage.getItem('email');

  const fetchReminders = useCallback(() => {
    axios.get('http://localhost:5000/api/reminders', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => setReminders(res.data))
      .catch(() => toast.error('Failed to load reminders'));
  }, [token]); // ✅ dependency passed to useCallback

  useEffect(() => {
    fetchReminders();
  }, [fetchReminders]); // ✅ no ESLint warning now

  const handleAdd = () => {
    if (!text || !date || !time) return toast.warn('Please fill all fields');
    if (!email) return toast.error('User email not found. Please login again.');

    axios.post('http://localhost:5000/api/reminders', {
      text, date, time, email, repeat
    }, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(() => {
      toast.success('Reminder added');
      setText('');
      setDate('');
      setTime('');
      setRepeat('once');
      fetchReminders();
    }).catch(() => toast.error('Add failed'));
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Delete this reminder?',
      text: 'This will permanently remove it.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#e53935',
      cancelButtonColor: '#3085d6'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`http://localhost:5000/api/reminders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        toast.success('Reminder deleted');
        fetchReminders();
      } catch {
        toast.error('Failed to delete reminder');
      }
    }
  };

  return (
    <div className="tasks-container">
      <h1>🔔 Your Reminders</h1>

      <div className="add-task-form">
        <input
          type="text"
          placeholder="Reminder text"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <select value={repeat} onChange={(e) => setRepeat(e.target.value)}>
          <option value="once">Once</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
        </select>
        <button onClick={handleAdd}>Add Reminder</button>
      </div>

      <div className="tasks-section">
        <h2>Upcoming Reminders</h2>
        <ul>
          {reminders.map(reminder => (
            <li key={reminder._id}>
              <div>
                <FaBell style={{ marginRight: 10 }} />
                <strong>{reminder.text}</strong><br />
                On: {reminder.date} at {reminder.time}<br />
                Repeat: {reminder.repeat}
              </div>
              <div>
                <button onClick={() => handleDelete(reminder._id)}><FaTrash /></button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <ToastContainer theme="colored" position="top-right" autoClose={2000} limit={3} />
    </div>
  );
}

export default Reminders;
