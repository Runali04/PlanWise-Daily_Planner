import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',  // Your backend base URL (adjust if necessary)
});

// Add token to headers if available
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token'); // Get the token from local storage
  if (token) {
    req.headers.Authorization = `Bearer ${token}`; // Set the token in request headers
  }
  return req;
});

export default API;
