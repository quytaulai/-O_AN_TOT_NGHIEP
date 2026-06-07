import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 10.0.2.2 is the localhost loopback for Android Emulator
// If running on a physical device via Expo Go, you MUST use the IP address of your PC (e.g. 192.168.1.x)
const api = axios.create({
  baseURL: 'http://192.168.68.103:5207/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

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

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/login' && originalRequest.url !== '/auth/refresh-token') {
      if (isRefreshing) {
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

      const refreshToken = await AsyncStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          const res = await api.post('/auth/refresh-token', { refreshToken });
          const newAccessToken = res.data.accessToken;
          const newRefreshToken = res.data.refreshToken;

          await AsyncStorage.setItem('token', newAccessToken);
          await AsyncStorage.setItem('refreshToken', newRefreshToken);

          api.defaults.headers.common['Authorization'] = 'Bearer ' + newAccessToken;
          originalRequest.headers['Authorization'] = 'Bearer ' + newAccessToken;

          processQueue(null, newAccessToken);
          isRefreshing = false;

          return api(originalRequest);
        } catch (err) {
          processQueue(err, null);
          isRefreshing = false;
          
          await AsyncStorage.removeItem('token');
          await AsyncStorage.removeItem('refreshToken');
          // Trong React Native, viá»‡c chuyá»ƒn hÆ°á»›ng sáº½ Ä‘Æ°á»£c xá» lÃ½ á»Ÿ cáº¥p Ä‘á»™ Router/Context, khÃ´ng dÃ¹ng window.location
          return Promise.reject(err);
        }
      } else {
        await AsyncStorage.removeItem('token');
        return Promise.reject(error);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;
