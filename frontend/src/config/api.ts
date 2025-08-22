// API Configuration for different environments
const getApiConfig = () => {
  const isDevelopment = import.meta.env.DEV;
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';

  return {
    API_BASE_URL: apiUrl,
    API_VERSION: 'v1',
    ENDPOINTS: {
      AUTH: {
        LOGIN: '/api/v1/auth/login',
        LOGOUT: '/api/v1/auth/logout',
        GITHUB: '/api/v1/auth/github',
        GOOGLE: '/api/v1/auth/google',
      },
      USER: {
        PROFILE: '/api/v1/user/profile',
        UPDATE: '/api/v1/user/update',
      },
      // Add more endpoints as needed
    },
    IS_DEVELOPMENT: isDevelopment,
  };
};

export const apiConfig = getApiConfig();

// Helper function to build full API URLs
export const buildApiUrl = (endpoint: string) => {
  return `${apiConfig.API_BASE_URL}${endpoint}`;
};

// Axios configuration helper
export const getAxiosConfig = () => ({
  baseURL: apiConfig.API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiConfig;
