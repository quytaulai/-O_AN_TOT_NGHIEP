import axios from 'axios';

const api = axios.create({
  baseURL: 'http://192.168.68.103:5207/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Thêm token vào các request nếu có
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Cờ để chống gọi nhiều lần refresh-token cùng lúc
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

// Xử lý lỗi token hết hạn hoặc tài khoản bị khóa
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Bỏ qua nếu lỗi không phải 401 hoặc lỗi xảy ra khi đang gọi chính API refresh, login
    if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/login' && originalRequest.url !== '/auth/refresh-token') {
      
      if (isRefreshing) {
        // Đưa các request 401 tiếp theo vào hàng đợi
        return new Promise(function(resolve, reject) {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return api(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          const res = await api.post('/auth/refresh-token', { refreshToken });
          const newAccessToken = res.data.accessToken;
          const newRefreshToken = res.data.refreshToken;

          localStorage.setItem('token', newAccessToken);
          localStorage.setItem('refreshToken', newRefreshToken);

          api.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
          originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;

          processQueue(null, newAccessToken);
          isRefreshing = false;

          return api(originalRequest); // Chạy lại request cũ
        } catch (err) {
          processQueue(err, null);
          isRefreshing = false;
          
          // Refresh thất bại -> Token hoàn toàn hết hạn hoặc bị thu hồi -> Đăng xuất
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(err);
        }
      } else {
        // Không có refresh token -> Đăng xuất
        localStorage.removeItem('token');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
