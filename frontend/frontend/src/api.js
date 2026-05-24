import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || '/api';

export const fetchLatestVitals = () =>
  axios.get(`${API_BASE}/vitals`).then(res => res.data);

export const fetchVitalsHistory = (limit = 20) =>
  axios.get(`${API_BASE}/vitals/history?limit=${limit}`).then(res => res.data);

export const sendVitals = async (heartRate, spo2) => {
  try {
    const response = await axios.post(`${API_BASE}/vitals`, {
      heartRate,
      spo2
    });
    return response.data;
  } catch (error) {
    console.error('Error sending vitals:', error);
    throw error;
  }
};

export const fetchAnalysis = (limit = 100) =>
  axios.get(`${API_BASE}/vitals/analysis?limit=${limit}`).then(res => res.data);