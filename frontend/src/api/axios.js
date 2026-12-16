import axios from 'axios';

const HOST = 'smartapprovalsystem.onrender.com';

const API = axios.create({
  baseURL: `https://${HOST}/api`,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default API;
