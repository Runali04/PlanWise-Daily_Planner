import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './tasks.css';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { motion, AnimatePresence } from 'framer-motion';

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [priority, setPriority] = useState('Medium');

  const [editTaskId, setEditTaskId] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [showModal, setShowModal] = useState(false);

  const [filterPriority, setFilterPriority] = useState('All');
  const [sortBy, setSortBy] = useState('priority');

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const token = localStorage.getItem('token');

  useEffect(() => {
    axios.get('http://localhost:5000/api/tasks', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setTasks(res.data))
      .catch(() => toast.error('Failed to fetch tasks ⚠️'));
  }, [token]);

  useEffect(() => {
    const overdueCount = tasks.filter(task => task.overdue && !task.completed).length;
    if (overdueCount > 0) {
      toast.warn(`${overdueCount} task${overdueCount > 1 ? 's are' : ' is'} overdue!`, {
        position: 'top-center',
        autoClose: 3000,
      });
    }
  }, [tasks]);

  const handleAddTask = () => {
  if (!newTask.trim() || !dueDate || !dueTime) {
    return toast.warn('Please fill all fields 📝');
  }

  const dueDateTime = new Date(`${dueDate}T${dueTime}`);

  const newTaskData = {
    title: newTask,
    dueDate: dueDateTime,
    priority
  };

  axios.post('http://localhost:5000/api/tasks', newTaskData, {
    headers: { Authorization: `Bearer ${token}` }
  }).then(res => {
    setTasks([...tasks, res.data]);
    setNewTask('');
    setDueDate('');
    setDueTime('');
    setPriority('Medium');
    toast.success('Task added successfully 🎉');
  }).catch(err => {
    console.error('Add error:', err);
    toast.error('Failed to add task ❌');
  });
};


  const toggleTaskStatus = (id) => {
    axios.patch(`http://localhost:5000/api/tasks/${id}/toggle`, {}, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      const updated = tasks.map(t => t._id === id ? res.data : t);
      setTasks(updated);
    }).catch(() => toast.error('Failed to toggle task status ⚠️'));
  };

  const handleDeleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasks.filter(task => task._id !== id));
      toast.success('Task deleted successfully 🗑️');
    } catch {
      toast.error('Failed to delete task ❌');
    }
  };

  const handleUpdateTask = () => {
    axios.put(`http://localhost:5000/api/tasks/${editTaskId}`, {
      title: editTitle,
      dueDate: editDate,
      priority: editPriority
    }, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      const updatedTasks = tasks.map(task => task._id === editTaskId ? res.data : task);
      setTasks(updatedTasks);
      setEditTaskId(null);
      setShowModal(false);
      toast.success('Task updated successfully ✏️');
    }).catch(() => toast.error('Failed to update task ❌'));
  };

  const priorityOrder = { High: 1, Medium: 2, Low: 3 };
  let sortedTasks = [...tasks];
  if (sortBy === 'priority') {
    sortedTasks.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  } else {
    sortedTasks.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }
  const filteredTasks = sortedTasks.filter(task =>
    filterPriority === 'All' ? true : task.priority === filterPriority
  );


  return (
    <div className="tasks-container">
      <h1>📝 Your Tasks</h1>

      <div className="add-task-form">
        <input type="text" placeholder="Add new task..." value={newTask} onChange={(e) => setNewTask(e.target.value)} />
        <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        <input
            type="time"
            value={dueTime}
            onChange={(e) => setDueTime(e.target.value)}
          />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>
        <button onClick={handleAddTask}>Add Task</button>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <label>Filter by Priority: </label>
        <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
          <option value="All">All</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <label style={{ marginLeft: '20px' }}>Sort by: </label>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="priority">Priority</option>
          <option value="dueDate">Due Date</option>
        </select>
      </div>

      <div className="tasks-section">
        <h2>Pending Tasks</h2>
        {filteredTasks.filter(task => !task.completed).length === 0 && <p>🎉 No pending tasks!</p>}
        <ul>
          {filteredTasks.filter(task => !task.completed).map(task => (
            <li key={task._id} className={task.overdue ? 'overdue-task' : ''}>
              <div>
                <strong>{task.title}</strong><br />
                Due: {task.dueDate?.slice(0, 10)} |
                <span className={`priority-tag ${task.priority?.toLowerCase?.() || 'medium'}`}>
                  {task.priority || 'Medium'}
                </span>
              </div>
              <button onClick={() => toggleTaskStatus(task._id)}>Mark as Completed</button>
              <button onClick={() => handleDeleteTask(task._id)}>Delete</button>
              <button onClick={() => {
                setEditTaskId(task._id);
                setEditTitle(task.title);
                setEditDate(task.dueDate?.slice(0, 10));
                setEditPriority(task.priority);
                setShowModal(true);
              }}>Edit</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="tasks-section">
        <h2>Completed Tasks ✅</h2>
        {filteredTasks.filter(task => task.completed).length === 0 && <p>No tasks completed yet. Let’s get to work!</p>}
        <ul>
          {filteredTasks.filter(task => task.completed).map(task => (
            <li key={task._id} className="completed-task">
              <div>
                <strong>{task.title}</strong><br />
                Due: {task.dueDate?.slice(0, 10)} |
                <span className={`priority-tag ${task.priority?.toLowerCase?.() || ''}`}>
                 {task.priority}</span>
              </div>
              <button onClick={() => toggleTaskStatus(task._id)}>Undo</button>
              <button onClick={() => handleDeleteTask(task._id)}>Delete</button>
            </li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}>
              <h3>Edit Task</h3>
              <input value={editTitle || ''} onChange={e => setEditTitle(e.target.value)} placeholder="Task Title" />
              <input type="date" value={editDate || ''} onChange={e => setEditDate(e.target.value)} />
              <select value={editPriority || 'Medium'} onChange={e => setEditPriority(e.target.value)}>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <div className="modal-actions">
                <button onClick={handleUpdateTask}>Save</button>
                <button onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ToastContainer theme="colored" position="top-right" autoClose={2000} limit={3} />
    </div>
  );
}

export default Tasks;