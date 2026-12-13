import { Outlet } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout'
import Forbidden from '../pages/errors/Forbidden'
import { useAuth } from '../hooks/useAuth'

/**
 * Yalnızca belirtilen rollere izin verir; diğerleri URL değişmeden 403 sayfası görür. PrivateRoute içinde kullanılır.
 * standalone: rota zaten PublicLayout içinde DEĞİLSE (panel rotaları) 403 sayfası menü ve alt bilgiyle çizilir.
 */
export default function RoleRoute({ roles, standalone = false }) {
  const { role } = useAuth()
  if (!roles.includes(role)) {
    return standalone ? <PublicLayout><Forbidden /></PublicLayout> : <Forbidden />
  }
  return <Outlet />
}
