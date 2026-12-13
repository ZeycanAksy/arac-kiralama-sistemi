import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import * as authApi from '../api/auth'
import { AUTH_LOGOUT_EVENT, refreshAccessToken } from '../api/client'
import { tokenStore } from '../api/tokenStore'
import { AuthContext } from './authContext'

export default function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (tokenStore.getRefresh() ? 'loading' : 'guest'))

  const clearSession = useCallback(() => {
    tokenStore.clear()
    setUser(null)
    setStatus('guest')
    queryClient.clear() // önceki kullanıcının önbelleği sızmasın
  }, [queryClient])

  // Sayfa yenilendiğinde: refresh token varsa sessizce yeni access al ve kullanıcıyı getir
  useEffect(() => {
    let cancelled = false
    if (!tokenStore.getRefresh()) return undefined
    ;(async () => {
      try {
        await refreshAccessToken() // paylaşılan tek istek: StrictMode'daki çift çalışma da güvenli
        const me = await authApi.getMe()
        if (!cancelled) {
          setUser(me)
          setStatus('authenticated')
        }
      } catch (error) {
        const rejected = error?.response?.status === 401 || error?.response?.status === 400
        if (!cancelled) {
          if (rejected || !error?.response) {
            // Ağ hatasında token'ı silmiyoruz: bağlantı gelince tekrar denenebilir
            if (rejected) tokenStore.clear()
            setUser(null)
            setStatus('guest')
          }
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  // axios interceptor refresh'i başaramazsa oturumu kapat
  useEffect(() => {
    window.addEventListener(AUTH_LOGOUT_EVENT, clearSession)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, clearSession)
  }, [clearSession])

  const login = useCallback(async (email, password) => {
    const data = await authApi.login(email, password)
    tokenStore.setTokens(data)
    setUser(data.user)
    setStatus('authenticated')
    return data.user
  }, [])

  // Kayıt başarılıysa kullanıcıyı ayrıca giriş yaptırır (tek adımda hesap + oturum)
  const register = useCallback(
    async (payload) => {
      await authApi.register(payload)
      return login(payload.email, payload.password)
    },
    [login],
  )

  const logout = useCallback(async () => {
    const refresh = tokenStore.getRefresh()
    try {
      if (refresh) await authApi.logout(refresh) // sunucuda refresh token'ı iptal et
    } catch {
      /* ağ/401 olsa bile yerel oturum her durumda kapanır */
    }
    clearSession()
  }, [clearSession])

  const reloadUser = useCallback(async () => {
    const me = await authApi.getMe()
    setUser(me)
    return me
  }, [])

  const value = useMemo(
    () => ({
      user,
      role: user?.role ?? null,
      status,
      isLoading: status === 'loading',
      isAuthenticated: status === 'authenticated',
      login,
      register,
      logout,
      reloadUser,
      setUser,
    }),
    [user, status, login, register, logout, reloadUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
