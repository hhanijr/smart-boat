import axios from 'axios';

// تكوين عنوان API الافتراضي
const instance = axios.create({
  baseURL: (import.meta.env.VITE_API_URL || 'http://localhost:5000'),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  },
  withCredentials: true
});

// إضافة التوكن لكل الطلبات
instance.interceptors.request.use(
  config => {
    // Remove /api prefix if it exists
    if (config.url?.startsWith('/api/')) {
      config.url = config.url.substring(4);
    }
    
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers['x-auth-token'] = token;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// اعتراض الطلبات للتعامل مع الأخطاء
instance.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // إذا كان الخطأ 401، قم بتوجيه المستخدم إلى صفحة تسجيل الدخول
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export default instance; 