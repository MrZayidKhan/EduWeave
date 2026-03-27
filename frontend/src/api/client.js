import axios from 'axios'

const fallbackBaseUrl = `${window.location.protocol}//${window.location.hostname || '127.0.0.1'}:8000`

function extractMessage(data) {
  if (!data) return 'Unexpected error'
  if (typeof data === 'string') return data
  if (Array.isArray(data.errors) && data.errors.length) return data.errors.join(' | ')
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) return data.detail.map((item) => item.msg || JSON.stringify(item)).join(' | ')
  if (typeof data.message === 'string') return data.message
  return 'Unexpected error'
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || fallbackBaseUrl,
  withCredentials: false,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('eduweave_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('EduWeave API error', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      raw: error,
    })
    const message = extractMessage(error.response?.data || error)
    const wrapped = new Error(message)
    wrapped.payload = error.response?.data
    wrapped.status = error.response?.status
    throw wrapped
  },
)

export default api
