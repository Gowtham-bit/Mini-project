import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const token = JSON.parse(userInfo).token;
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
};

// Movies API calls
export const moviesAPI = {
  getPopular: (page = 1) => api.get(`/movies/popular?page=${page}`),
  getTrending: (timeWindow = 'week') => api.get(`/movies/trending?time=${timeWindow}`),
  search: (query, page = 1) => api.get(`/movies/search?query=${query}&page=${page}`),
  searchMovies: ({ query, page = 1 }) => api.get(`/movies/search?query=${encodeURIComponent(query)}&page=${page}`),
  getByGenre: (genreId, page = 1) => api.get(`/movies/genre/${genreId}?page=${page}`),
  getDetails: (movieId) => api.get(`/movies/${movieId}`),
  discover: ({ page = 1, sort_by = 'popularity.desc', with_genres = '' }) => {
    let url = `/movies/discover?page=${page}&sort_by=${sort_by}`;
    if (with_genres) url += `&with_genres=${with_genres}`;
    return api.get(url);
  },
};

// User API calls
export const userAPI = {
  updateProfile: (userData) => api.put('/users/profile', userData),
  getWatchlist: () => api.get('/users/watchlist'),
  addToWatchlist: (movieId) => api.post('/users/watchlist', { movieId }),
  removeFromWatchlist: (movieId) => api.delete(`/users/watchlist/${movieId}`),
  getWatchHistory: () => api.get('/users/history'),
  addToWatchHistory: (movieId) => api.post('/users/history', { movieId }),
  updatePreferences: (preferences) => api.put('/users/preferences', preferences),
  saveQuizResults: (results) => api.post('/users/quiz', { results }),
};

// Recommendations API calls
export const recommendationsAPI = {
  getContentBased: (movieId) => api.get(`/recommendations/content-based/${movieId}`),
  getCollaborative: () => api.get('/recommendations/collaborative'),
  getHybrid: () => api.get('/recommendations/hybrid'),
  getTimeBased: () => api.get('/recommendations/time-based'),
  getChatbotRecommendations: (message) => api.post('/recommendations/chatbot', { message }),
};

export default api;