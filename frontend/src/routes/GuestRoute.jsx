import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { PageSpinner } from '../components/ui'
import { ROLES, homeForRole } from '../utils/constants'
import { useAuth } from '../hooks/useAuth'

function isAllowedForRole(pathname, role) {
  if (!pathname) return false
  if (pathname.startsWith('/yonetim')) {
    return role === ROLES.ADMIN || role === ROLES.STAFF
  }
  if (pathname.startsWith('/firma')) {
    return role === ROLES.COMPANY_OWNER
  }
  if (pathname.startsWith('/rezervasyonlarim')) {
    return role === ROLES.CUSTOMER
  }
  return true
}

/** Giriş/kayıt sayfaları: zaten giriş yapmış kullanıcı buraya girmeden yönlendirilir. */
export default function GuestRoute() {
  const { isAuthenticated, isLoading, role } = useAuth()
  const location = useLocation()
  if (isLoading) return <PageSpinner label="Oturum kontrol ediliyor…" />
  if (isAuthenticated) {
    const from = location.state?.from
    const target = from && isAllowedForRole(from.pathname, role)
      ? `${from.pathname}${from.search ?? ''}`
      : homeForRole(role)
    return <Navigate to={target} replace />
  }
  return <Outlet />
}