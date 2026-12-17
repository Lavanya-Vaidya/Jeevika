const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const configuredMlApiUrl = import.meta.env.VITE_ML_API_URL?.trim();
const onJeevikaRender = typeof window !== 'undefined' && window.location.hostname === 'jeevika-frontend.onrender.com';

export const API_BASE_URL = (configuredApiUrl || (onJeevikaRender
  ? 'https://jeevika-backend-s1p3.onrender.com'
  : 'http://localhost:5050')).replace(/\/$/, '');

export const ML_API_BASE_URL = (configuredMlApiUrl || (onJeevikaRender
  ? 'https://jeevika-ml-api-1.onrender.com'
  : 'http://localhost:8000')).replace(/\/$/, '');
