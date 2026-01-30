// API Service for HYDRO App
// Connects to the backend server

const API_BASE_URL = 'http://192.168.1.4:3001/api';

// For Android emulator, use: 'http://10.0.2.2:3001/api'
// For iOS simulator, use: 'http://localhost:3001/api'
// For physical device, use your computer's IP: 'http://192.168.x.x:3001/api'

class ApiService {
  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  // Helper method for API calls
  async fetch(endpoint, options = {}) {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'API request failed');
      }

      return data;
    } catch (error) {
      console.error(`API Error (${endpoint}):`, error.message);
      throw error;
    }
  }

  // ============================================
  // CATEGORIES
  // ============================================

  async getCategories() {
    return this.fetch('/categories');
  }

  async getCategory(id) {
    return this.fetch(`/categories/${id}`);
  }

  // ============================================
  // BOTTLES
  // ============================================

  async getBottles(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(`/bottles${queryString ? `?${queryString}` : ''}`);
  }

  async getBottlesByCategory(categoryId, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(
      `/bottles/category/${categoryId}${queryString ? `?${queryString}` : ''}`
    );
  }

  async getBottle(id) {
    return this.fetch(`/bottles/${id}`);
  }

  async getFeaturedBottles() {
    return this.fetch('/bottles/featured/all');
  }

  // ============================================
  // SEARCH
  // ============================================

  async search(query, filters = {}) {
    const params = { q: query, ...filters };
    const queryString = new URLSearchParams(params).toString();
    return this.fetch(`/search?${queryString}`);
  }

  async searchWeb(query) {
    return this.fetch(`/search/web?q=${encodeURIComponent(query)}`);
  }

  // ============================================
  // STATS
  // ============================================

  async getStats() {
    return this.fetch('/stats');
  }
}

// Export singleton instance
export const api = new ApiService();

// Export individual functions for convenience
export const getCategories = () => api.getCategories();
export const getCategory = (id) => api.getCategory(id);
export const getBottles = (params) => api.getBottles(params);
export const getBottlesByCategory = (categoryId, params) =>
  api.getBottlesByCategory(categoryId, params);
export const getBottle = (id) => api.getBottle(id);
export const getFeaturedBottles = () => api.getFeaturedBottles();
export const search = (query, filters) => api.search(query, filters);
export const searchWeb = (query) => api.searchWeb(query);
export const getStats = () => api.getStats();

export default api;
