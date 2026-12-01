import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
})

let accessToken = null
let refreshRequest = null

export function setAccessToken(token) {
  accessToken = token || null
}

api.interceptors.request.use((request) => {
  if (accessToken) request.headers.Authorization = `Bearer ${accessToken}`
  return request
})

api.interceptors.response.use((response) => response, async (error) => {
  const request = error.config
  const url = request?.url || ''
  const canRefresh = error.response?.status === 401 && request && !request._retried &&
    !/\/auth\/(login|register|refresh|logout)$/.test(url)
  if (!canRefresh) return Promise.reject(error)

  request._retried = true
  try {
    refreshRequest ||= api.post('/auth/refresh').then(({ data }) => {
      setAccessToken(data.accessToken)
      return data.accessToken
    }).finally(() => { refreshRequest = null })
    request.headers.Authorization = `Bearer ${await refreshRequest}`
    return api(request)
  } catch (refreshError) {
    setAccessToken(null)
    window.dispatchEvent(new CustomEvent('synergize:unauthorized'))
    return Promise.reject(refreshError)
  }
})

export function apiErrorMessage(error) {
  return error?.response?.data?.error?.message || error?.response?.data?.message || 'Something went wrong. Please try again.'
}
