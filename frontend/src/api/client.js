import axios from 'axios'

// In dev, Vite proxies "/api" to the Laravel backend (see vite.config.js).
// In prod, set VITE_API_URL to the backend origin (e.g. https://api.example.com/api).
const baseURL = import.meta.env.VITE_API_URL || '/api'

export const TOKEN_KEY = 'ram_token'

export const getToken = () => localStorage.getItem(TOKEN_KEY)
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token)
export const clearToken = () => localStorage.removeItem(TOKEN_KEY)

const client = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
})

// Attach the bearer token on every request.
client.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Globally handle expired / invalid sessions.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const url = error?.config?.url || ''
    // Don't bounce on a failed login attempt — let the form show the error.
    if (status === 401 && !url.includes('/auth/login')) {
      clearToken()
      if (window.location.pathname !== '/login') {
        window.location.assign('/login')
      }
    }
    return Promise.reject(error)
  },
)

export default client
