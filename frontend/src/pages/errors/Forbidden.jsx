import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { Button, Container, Seo } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { homeForRole, ROUTES } from '../../utils/constants'

export default function Forbidden() {
  const { role, isAuthenticated } = useAuth()
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <Seo title="Yetkisiz erişim" noIndex />
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-sm bg-danger-soft text-danger">
        <ShieldAlert size={40} aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">Hata 403</p>
      <h1 className="mt-2 text-3xl font-bold text-text sm:text-4xl">Bu sayfaya erişim yetkiniz yok</h1>
      <p className="mt-3 max-w-md text-muted">Hesabınızın rolü bu sayfayı görüntülemeye izin vermiyor. Yanlış bir hesapla giriş yaptıysanız çıkış yapıp tekrar deneyin.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button as={Link} to={isAuthenticated ? homeForRole(role) : ROUTES.HOME}>Ana sayfaya dön</Button>
        {!isAuthenticated && <Button as={Link} to={ROUTES.LOGIN} variant="outline">Giriş yap</Button>}
      </div>
    </Container>
  )
}
