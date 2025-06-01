import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import Navbar from './components/navbar';
import Home from './pages/home';
import Dashboard from './pages/dashboard';
import Tasks from './pages/tasks';
import Reminders from './pages/reminders';
import Diary from './pages/diary';
import LoginRegister from './pages/loginRegister';

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    setLoading(false);
  }, []);

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: 'Logout Confirmation',
      text: 'Are you sure you want to logout?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, logout',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      Swal.fire('Logged out!', 'You have been successfully logged out.', 'success');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <Router>
      <Navbar isAuthenticated={isAuthenticated} handleLogout={handleLogout} />
      <div className="container mt-4">
        <Routes>
          <Route path="/home" element={<Home />} />
          <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/tasks" element={isAuthenticated ? <Tasks /> : <Navigate to="/login" />} />
          <Route path="/reminders" element={isAuthenticated ? <Reminders /> : <Navigate to="/login" />} />
          <Route path="/diary" element={isAuthenticated ? <Diary /> : <Navigate to="/login" />} />
          <Route path="/login" element={<LoginRegister onLogin={() => setIsAuthenticated(true)} />} />
          <Route path="/register" element={<LoginRegister onLogin={() => setIsAuthenticated(true)} />} />
          <Route path="/" element={<Navigate to="/home" />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;
