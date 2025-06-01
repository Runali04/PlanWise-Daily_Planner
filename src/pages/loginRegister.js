
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Spinner } from 'react-bootstrap';
import axios from 'axios';

function LoginRegister({ onLogin }) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isRegistering
        ? 'http://localhost:5000/api/auth/register'
        : 'http://localhost:5000/api/auth/login';

      const payload = isRegistering
        ? { name: email.split('@')[0], email, password }
        : { email, password };

      const res = await axios.post(endpoint, payload);

      toast.success(`${isRegistering ? 'Registration' : 'Login'} successful!`);
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("email", res.data.email);
      if (onLogin) onLogin();
      navigate('/dashboard');
    } catch (err) {
      console.error('Authentication error:', err);
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container text-center mt-5">
      <h2>{isRegistering ? 'Register' : 'Login'}</h2>
      <form onSubmit={handleFormSubmit} className="mt-3">
        <input
          type="email"
          placeholder="Email"
          className="form-control mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          className="form-control mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary w-100" disabled={loading}>
          {loading ? <Spinner animation="border" size="sm" /> : isRegistering ? 'Register' : 'Login'}
        </button>
      </form>

      <p className="mt-3">
        {isRegistering ? 'Already have an account?' : "Don't have an account?"}{' '}
        <button
          type="button"
          className="btn btn-link p-0"
          onClick={() => setIsRegistering(!isRegistering)}
        >
          {isRegistering ? 'Login' : 'Register'}
        </button>
      </p>
    </div>
  );
}

export default LoginRegister;
