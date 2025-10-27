// api.ts
import axios, { AxiosRequestHeaders } from 'axios';
import { authService } from './authService';

const API_BASE_URL = 'https://front-mission.bigs.or.kr';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

// Helper: safely set/get headers with case-insensitive keys
function setHeader(headers: AxiosRequestHeaders, key: string, value: string) {
  if (!headers) return;
  // prefer exact key if present, otherwise try lowercase
  if (Object.prototype.hasOwnProperty.call(headers, key)) {
    headers[key] = value;
  } else if (Object.prototype.hasOwnProperty.call(headers, key.toLowerCase())) {
    headers[key.toLowerCase()] = value;
  } else {
    headers[key] = value;
  }
}

function deleteHeader(headers: AxiosRequestHeaders, key: string) {
  if (!headers) return;
  if (Object.prototype.hasOwnProperty.call(headers, key)) {
    delete headers[key];
  }
  if (Object.prototype.hasOwnProperty.call(headers, key.toLowerCase())) {
    delete headers[key.toLowerCase()];
  }
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // ensure headers object exists
    config.headers = config.headers || {};

    // attach access token if exists
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (token) {
        setHeader(config.headers, 'Authorization', `Bearer ${token}`);
      }
    } catch (err) {
      // ignore localStorage errors in non-browser env
    }

    // If the payload is FormData, let the browser set Content-Type (with boundary)
    // Do not set Content-Type for FormData. Remove any existing Content-Type header.
    if (config.data instanceof FormData) {
      deleteHeader(config.headers, 'Content-Type');
    } else {
      // For non-FormData requests, ensure Content-Type: application/json when not already set
      const hasContentType =
        Object.keys(config.headers).some(k => k.toLowerCase() === 'content-type');
      if (!hasContentType) {
        setHeader(config.headers, 'Content-Type', 'application/json');
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor with refresh logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    // If no originalRequest or already retried, reject
    if (!originalRequest) {
      return Promise.reject(error);
    }

    const status = error.response?.status;

    // Attempt refresh on 401
    if (status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;
        if (!refreshToken) {
          // No refresh token: clear storage and redirect to login
          if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        // Call refresh endpoint via authService (avoid using `api` to prevent interceptor loop)
        const refreshResponse = await authService.refreshToken({ refreshToken });
        const { accessToken, refreshToken: newRefreshToken } = refreshResponse.data || {};

        if (!accessToken) {
          // Refresh did not return a token
          if (typeof window !== 'undefined') {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
          }
          return Promise.reject(error);
        }

        // Save new tokens
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', accessToken);
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
          }
        }

        // Set new Authorization header and retry original request
        originalRequest.headers = originalRequest.headers || {};
        setHeader(originalRequest.headers, 'Authorization', `Bearer ${accessToken}`);

        return api(originalRequest);
      } catch (refreshErr) {
        // Refresh failed: clear storage and redirect
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
