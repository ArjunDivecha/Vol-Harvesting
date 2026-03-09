import axios from 'axios';

const API_BASE = process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const backtestAPI = {
  runBacktest: async (config) => {
    const response = await api.post('/backtest', { config });
    return response.data;
  },
  
  getReport: async (config) => {
    const response = await api.post('/report', { config });
    return response.data;
  },
  
  listRuns: async () => {
    const response = await api.get('/runs');
    return response.data;
  },
  
  getRun: async (runId) => {
    const response = await api.get(`/runs/${runId}`);
    return response.data;
  },
};

export default api;