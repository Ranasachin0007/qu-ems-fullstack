import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:8000'),
});

// Simple in-memory cache
export const apiCache = new Map();
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

// Add a request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Handle caching for GET requests
    if (config.method?.toLowerCase() === 'get') {
      const key = config.url + JSON.stringify(config.params || {});
      const cachedItem = apiCache.get(key);
      
      if (cachedItem && Date.now() - cachedItem.timestamp < CACHE_TTL) {
        // Return custom adapter with cached response
        config.adapter = () => Promise.resolve({
          data: cachedItem.data,
          status: 200,
          statusText: 'OK',
          headers: {},
          config: config,
          request: {}
        });
      }
    } else {
      // Clear cache on mutations (POST, PUT, DELETE, PATCH)
      apiCache.clear();
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    // Process response data to inject isPastEvent for events
    const injectPastEventFlag = (item) => {
      if (item && typeof item === 'object' && item.date && item.title) {
        item.isPastEvent = new Date(item.date) < new Date();
      }
      return item;
    };

    const sortEventsIfApplicable = (arr) => {
      if (arr.length > 0 && arr[0] && typeof arr[0] === 'object' && 'isPastEvent' in arr[0]) {
        arr.sort((a, b) => {
          if (a.isPastEvent === b.isPastEvent) {
            // If both are past, show most recent past first. If both are active, show closest future first.
            return a.isPastEvent 
              ? new Date(b.date) - new Date(a.date) 
              : new Date(a.date) - new Date(b.date);
          }
          return a.isPastEvent ? 1 : -1;
        });
      }
      return arr;
    };

    if (Array.isArray(response.data)) {
      response.data = sortEventsIfApplicable(response.data.map(injectPastEventFlag));
    } else if (response.data && typeof response.data === 'object') {
      // In case it's a single event or nested response
      injectPastEventFlag(response.data);
      if (Array.isArray(response.data.data)) {
         response.data.data = sortEventsIfApplicable(response.data.data.map(injectPastEventFlag));
      }
    }

    // Save response to cache if it's a GET request
    if (response.config.method?.toLowerCase() === 'get') {
      const key = response.config.url + JSON.stringify(response.config.params || {});
      apiCache.set(key, {
        timestamp: Date.now(),
        data: response.data
      });
    }
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
