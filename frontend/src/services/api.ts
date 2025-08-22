import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL, IS_DEBUG } from '../utils/apiEnvironment';

// Define interface for API error responses
export interface ApiErrorResponse {
  status: number;
  message: string;
  error?: string;
}

// Create axios instance with default config
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60 seconds timeout
  withCredentials: true, // Enable sending cookies with cross-origin requests
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // No need to manually set Authorization header
    // Cookies will be automatically sent with requests
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling common errors
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    // Log errors in debug mode
    if (IS_DEBUG) {
      console.error('🔴 API Error:', {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        url: error.config?.url,
        method: error.config?.method,
      });
    }

    // Format and reject with structured error object
    return Promise.reject({
      status: error.response?.status || 500,
      message: error.response?.data?.message || error.message || 'An error occurred',
      error: error.message || 'Unknown error',
    } as ApiErrorResponse);
  }
);

export default api;
