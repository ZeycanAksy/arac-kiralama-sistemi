import { useEffect } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as authApi from '../api/auth'
import { AUTH_LOGOUT_EVENT, refreshAccessToken } from '../api/client'
import { tokenStore } from '../api/tokenStore'
import { useAuth } from '../hooks/useAuth'
import AuthProvider from './AuthProvider'

vi.mock('../api/auth', () => ({ login: vi.fn(), register: vi.fn(), logout: vi.fn(), getMe: vi.fn() }))
vi.mock('../api/client', async (importOriginal) => ({ ...(await importOriginal()), refreshAccessToken: vi.fn() }))

const USER = { id: 3, email: 'cem@x.com', first_name: 'Cem', role: 'customer' }

const authRef = { current: null } // testlerin login/logout fonksiyonlarına erişmesi için
function Probe() {
  const auth = useAuth()
  useEffect(() => {
    authRef.current = auth
  })
  return <p data-testid="status">{auth.status}{auth.user ? `:${auth.user.email}` : ''}</p>
}

const mount = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <Probe />
      </AuthProvider>
    </QueryClientProvider>,
  )

describe('AuthProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tokenStore.clear()
  })

  it('refresh token yoksa doğrudan misafirdir ve ağ isteği yapmaz', () => {
    mount()
    expect(screen.getByTestId('status')).toHaveTextContent('guest')
    expect(refreshAccessToken).not.toHaveBeenCalled()
  })

  it('sayfa yenilendiğinde refresh token ile oturumu geri yükler', async () => {
    tokenStore.setRefresh('r-1')
    refreshAccessToken.mockResolvedValue('yeni-access')
    authApi.getMe.mockResolvedValue(USER)
    mount()
    expect(screen.getByTestId('status')).toHaveTextContent('loading')
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('authenticated:cem@x.com'))
  })

  it('refresh reddedilirse misafir olur ve token\'ı temizler', async () => {
    tokenStore.setRefresh('r-eski')
    refreshAccessToken.mockRejectedValue({ response: { status: 401 } })
    mount()
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('guest'))
    expect(tokenStore.getRefresh()).toBeNull()
  })

  it('ağ hatasında (yanıt yok) misafir görünür ama refresh token silinmez', async () => {
    tokenStore.setRefresh('r-1')
    refreshAccessToken.mockRejectedValue(new Error('Network Error'))
    mount()
    await waitFor(() => expect(screen.getByTestId('status')).toHaveTextContent('guest'))
    expect(tokenStore.getRefresh()).toBe('r-1')
  })

  it('login token\'ları saklar ve kullanıcıyı ayarlar', async () => {
    authApi.login.mockResolvedValue({ access: 'a-1', refresh: 'r-9', user: USER })
    mount()
    await act(() => authRef.current.login('cem@x.com', 'Parola-1!'))
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated:cem@x.com')
    expect(tokenStore.getAccess()).toBe('a-1')
    expect(tokenStore.getRefresh()).toBe('r-9')
  })

  it('register önce hesabı açar, sonra aynı bilgilerle giriş yapar', async () => {
    authApi.register.mockResolvedValue({})
    authApi.login.mockResolvedValue({ access: 'a', refresh: 'r', user: USER })
    mount()
    await act(() => authRef.current.register({ email: 'cem@x.com', password: 'Parola-1!' }))
    expect(authApi.register).toHaveBeenCalledTimes(1)
    expect(authApi.login).toHaveBeenCalledWith('cem@x.com', 'Parola-1!')
    expect(screen.getByTestId('status')).toHaveTextContent('authenticated')
  })

  it('logout sunucuda refresh token\'ı iptal eder ve yerel oturumu kapatır', async () => {
    authApi.login.mockResolvedValue({ access: 'a', refresh: 'r-9', user: USER })
    authApi.logout.mockResolvedValue({})
    mount()
    await act(() => authRef.current.login('cem@x.com', 'x'))
    await act(() => authRef.current.logout())
    expect(authApi.logout).toHaveBeenCalledWith('r-9')
    expect(screen.getByTestId('status')).toHaveTextContent('guest')
    expect(tokenStore.getRefresh()).toBeNull()
  })

  it('sunucu çıkışı başarısız olsa bile yerel oturum kapanır', async () => {
    authApi.login.mockResolvedValue({ access: 'a', refresh: 'r', user: USER })
    authApi.logout.mockRejectedValue(new Error('Network Error'))
    mount()
    await act(() => authRef.current.login('cem@x.com', 'x'))
    await act(() => authRef.current.logout())
    expect(screen.getByTestId('status')).toHaveTextContent('guest')
  })

  it('axios interceptor oturum kapatma olayı yayınlayınca misafir olur', async () => {
    authApi.login.mockResolvedValue({ access: 'a', refresh: 'r', user: USER })
    mount()
    await act(() => authRef.current.login('cem@x.com', 'x'))
    act(() => {
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
    })
    expect(screen.getByTestId('status')).toHaveTextContent('guest')
  })
})
