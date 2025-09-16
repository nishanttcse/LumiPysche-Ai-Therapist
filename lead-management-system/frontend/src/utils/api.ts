import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

export const apiService = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Include cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor
apiService.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiService.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      // Unauthorized - token might be expired
      console.log('Unauthorized request - redirecting to login');
      // Don't redirect here as it might cause infinite loops
      // Let the components handle the 401 response
    }
    
    return Promise.reject(error);
  }
);

// API endpoints
export const leadAPI = {
  getAll: (params?: any) => apiService.get('/leads', { params }),
  getById: (id: number) => apiService.get(`/leads/${id}`),
  create: (leadData: any) => apiService.post('/leads', leadData),
  update: (id: number, leadData: any) => apiService.put(`/leads/${id}`, leadData),
  delete: (id: number) => apiService.delete(`/leads/${id}`),
};

export const authAPI = {
  login: (email: string, password: string) => 
    apiService.post('/auth/login', { email, password }),
  register: (userData: any) => apiService.post('/auth/register', userData),
  logout: () => apiService.post('/auth/logout'),
  me: () => apiService.get('/auth/me'),
};

export default apiService;