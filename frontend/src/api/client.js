import axios from 'axios'
import { tokenStore } from './tokenStore'

export const API_URL = (import.meta.env?.VITE_API_URL || 'http://localhost:8000/api/v1').replace(/\/$/, '')

/** Refresh başarısız olunca fırlatılır; AuthProvider dinleyip oturumu kapatır */
export const AUTH_LOGOUT_EVENT = 'auth:logout'

export const api = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  timeout: 20000,
})

// Refresh isteği interceptor döngüsüne girmesin diye ayrı, "çıplak" bir istemci
export const refreshClient = axios.create({ baseURL: API_URL, timeout: 20000 })

const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh']
const isAuthPath = (url = '') => AUTH_PATHS.some((p) => url.includes(p))

let refreshPromise = null

/**
 * Access token'ı yeniler. Aynı anda gelen tüm çağrılar TEK bir isteği paylaşır (kuyruk):
 * backend refresh'i her kullanımda döndürdüğü (rotasyon) için paralel iki yenileme,
 * ikincisinin kara listedeki token'la 401 almasına ve oturumun düşmesine yol açardı.
 */
export function refreshAccessToken() {
  if (!refreshPromise) {
    const refresh = tokenStore.getRefresh()
    if (!refresh) return Promise.reject(new Error('refresh token yok'))
    refreshPromise = refreshClient
      .post('/auth/refresh', { refresh })
      .then((res) => {
        tokenStore.setTokens(res.data) // yeni access + yeni (rotasyonlu) refresh
        return res.data.access
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

api.interceptors.request.use((config) => {
  const token = tokenStore.getAccess()
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { response, config } = error
    const canRefresh =
      response?.status === 401 && config && !config._retry && !isAuthPath(config.url) && tokenStore.getRefresh()
    if (!canRefresh) throw error

    config._retry = true // her istek en fazla bir kez yeniden denenir
    const current = tokenStore.getAccess()
    const sentWith = config.headers?.Authorization
    try {
      // Başka bir istek token'ı zaten yenilediyse (gönderdiğimiz başlık eskimişse) yeniden yenileme yapma
      const access = current && sentWith && sentWith !== `Bearer ${current}` ? current : await refreshAccessToken()
      config.headers.Authorization = `Bearer ${access}`
      return await api(config)
    } catch (refreshError) {
      const status = refreshError?.response?.status
      // Refresh reddedildiyse (süresi dolmuş / iptal) oturum biter. Ağ hatasında token korunur.
      if (refreshError?.config?.url?.includes('/auth/refresh') && (status === 401 || status === 400)) {
        tokenStore.clear()
        window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
      }
      throw refreshError?.config?.url?.includes('/auth/refresh') ? error : refreshError
    }
  },
)

/** Çağrılan tüm modüller yalnızca response.data ile ilgilenir */
export const unwrap = (promise) => promise.then((res) => res.data)
