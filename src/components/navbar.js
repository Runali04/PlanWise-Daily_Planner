
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './navbar.css';

const Navbar = ({ isAuthenticated, handleLogout }) => {
  const [avatar, setAvatar] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      try {
        const res = await axios.get('http://localhost:5000/api/users/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAvatar(res.data.avatar);
      } catch (err) {
        console.error('Failed to load avatar:', err.message);
      }
    };
    fetchProfile();
  }, []);

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light custom-navbar">
      <div className="container-fluid">
        <Link className="navbar-brand" to="/">My Planner</Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
          aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item"><Link className="nav-link" to="/home">Home</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/dashboard">Dashboard</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/tasks">Tasks</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/reminders">Reminders</Link></li>
            <li className="nav-item"><Link className="nav-link" to="/diary">Diary</Link></li>
            {!isAuthenticated ? (
              <li className="nav-item"><Link className="nav-link" to="/login">Login/Register</Link></li>
            ) : (
              <>
                <li className="nav-item">
                  <button className="nav-link btn btn-link" onClick={handleLogout}>Logout</button>
                </li>
                <li className="nav-item">
                  <img
                    src={avatar || "/default-avatar.png"}
                    className="nav-avatar"
                    alt="Avatar"
                  />
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
