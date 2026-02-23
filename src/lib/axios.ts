import axios from 'axios';
import { useAuthStore } from '../store/useAuthStore';   

export const apiClient = axios.create({
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para inyectar el token
apiClient.interceptors.request.use(
  (config) => {
    // Obetener el token directamente
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores globales
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Si el token es invalido se ciera sesion y redirige al login
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);