import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Building2, LogOut, Menu, Shield, User, X } from 'lucide-react'
import { Button } from '../ui'
import { useAuth } from '../../hooks/useAuth'
import { cn } from '../../utils/cn'
import { ROLE_LABELS, ROLES, ROUTES } from '../../utils/constants'
import { DURATION, EASE } from '../../styles/motion'
import Logo from './Logo'
import { MAIN_LINKS } from './siteNav'

function MobileMenu({ open, onClose }) {
  const { user, isAuthenticated, role, logout } = useAuth()
  const row = 'block border-b border-border py-4 text-lg font-semibold text-text'
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
          className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-white md:hidden"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: DURATION.base, ease: EASE }}
        >
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-5">
            <Logo />
            <button type="button" onClick={onClose} aria-label="Menüyü kapat" className="flex h-10 w-10 items-center justify-center rounded-sm hover:bg-surface">
              <X size={24} />
            </button>
          </div>
          <nav aria-label="Mobil menü" className="flex-1 px-5 py-2">
            {MAIN_LINKS.map((l) => (
              <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => cn(row, isActive && 'text-primary')} onClick={onClose}>
                {l.label}
              </NavLink>
            ))}
            {isAuthenticated && role === ROLES.CUSTOMER && <Link to={ROUTES.MY_RESERVATIONS} className={row} onClick={onClose}>Rezervasyonlarım</Link>}
            {isAuthenticated && role === ROLES.COMPANY_OWNER && <Link to={ROUTES.COMPANY} className={row} onClick={onClose}>Firma &amp; Araç Teklif Paneli</Link>}
            {isAuthenticated && role === ROLES.STAFF && <Link to={ROUTES.STAFF} className={row} onClick={onClose}>Personel Paneli</Link>}
            {isAuthenticated && role === ROLES.ADMIN && <Link to={ROUTES.ADMIN_APPROVALS} className={row} onClick={onClose}>Yönetici Onay Paneli</Link>}
            <Link to={ROUTES.CONTACT} className={row} onClick={onClose}>İletişim</Link>
          </nav>
          <div className="space-y-3 border-t border-border px-5 py-5">
            {isAuthenticated ? (
              <>
                <div className="rounded-md bg-slate-50 p-3 text-sm">
                  <p className="font-bold text-text">{user?.first_name ? `${user.first_name} ${user.last_name}` : user?.email}</p>
                  <p className="text-xs text-muted">{user?.email} · {ROLE_LABELS[role] || role}</p>
                </div>
                <Button as={Link} to={ROUTES.PROFILE} variant="outline" fullWidth onClick={onClose}>Profilim</Button>
                <Button variant="ghost" fullWidth onClick={() => { onClose(); logout() }}>Çıkış Yap</Button>
              </>
            ) : (
              <>
                <Button as={Link} to={ROUTES.LOGIN} fullWidth onClick={onClose}>Giriş Yap</Button>
                <Button as={Link} to={ROUTES.REGISTER} variant="outline" fullWidth onClick={onClose}>Üye Ol</Button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function SiteHeader() {
  const { user, isAuthenticated, isLoading, role, logout } = useAuth()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [openAt, setOpenAt] = useState(null)
  const open = openAt === pathname

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const reservationTo = isAuthenticated && role === ROLES.CUSTOMER ? ROUTES.MY_RESERVATIONS : ROUTES.LOGIN
  const reservationState = isAuthenticated ? undefined : { from: { pathname: ROUTES.MY_RESERVATIONS, search: '' } }

  const displayName = user?.first_name
    ? `${user.first_name} ${user.last_name}`.trim()
    : user?.company_profile?.company_name || user?.email

  return (
    <>
      <header className={cn('sticky top-0 z-50 bg-white transition-shadow duration-200', scrolled ? 'shadow-nav' : 'border-b border-border')}>
        <nav aria-label="Ana menü" className="mx-auto flex h-[68px] max-w-site items-center justify-between gap-3 px-4 md:px-6">
          <div className="shrink-0">
            <Logo />
          </div>

          <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {MAIN_LINKS.map((l) => (
              <li key={l.label} className="shrink-0">
                <NavLink
                  to={l.to}
                  end={l.end}
                  className={({ isActive }) =>
                    cn(
                      'relative inline-block whitespace-nowrap px-2.5 py-6 text-[14.5px] font-medium transition-colors hover:text-primary xl:px-3.5 xl:text-[15px]',
                      isActive ? 'text-primary after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:bg-primary xl:after:inset-x-3.5' : 'text-text',
                    )
                  }
                >
                  {l.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-2.5">
            {(!isAuthenticated || role === ROLES.CUSTOMER) && (
              <Button as={Link} to={reservationTo} state={reservationState} variant="brandOutline" size="sm" className="whitespace-nowrap max-md:hidden">
                Rezervasyonum
              </Button>
            )}

            <div className="hidden items-center gap-2 md:flex">
              {isLoading ? (
                <span className="h-10 w-32 animate-pulse rounded-sm bg-surface" aria-hidden="true" />
              ) : isAuthenticated ? (
                <div className="flex items-center gap-2">
                  {role === ROLES.COMPANY_OWNER && (
                    <Button as={Link} to={ROUTES.COMPANY} size="sm" variant="outline" className="shrink-0 gap-1.5 whitespace-nowrap">
                      <Building2 className="h-4 w-4 shrink-0 text-primary" />
                      Araç Teklif Et
                    </Button>
                  )}
                  {role === ROLES.ADMIN && (
                    <Button as={Link} to={ROUTES.ADMIN_APPROVALS} size="sm" variant="outline" className="shrink-0 gap-1.5 whitespace-nowrap">
                      <Shield className="h-4 w-4 shrink-0 text-primary" />
                      Onay Paneli
                    </Button>
                  )}

                  {/* Kompakt ve tek satır profil rozeti */}
                  <div className="flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-slate-50 py-1 pl-2.5 pr-1.5">
                    <Link to={ROUTES.PROFILE} title="Profilimi Düzenle" className="flex items-center gap-2 hover:opacity-85">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <User className="h-3.5 w-3.5" />
                      </div>
                      <div className="leading-none">
                        <div className="flex items-center gap-1.5">
                          <span className="max-w-[130px] truncate text-xs font-bold text-text">{displayName}</span>
                          {role === ROLES.COMPANY_OWNER && user?.company_profile && (
                            <span
                              className={cn(
                                'h-2 w-2 shrink-0 rounded-full',
                                user.company_profile.approval_status === 'approved' ? 'bg-emerald-500' : 'bg-amber-500',
                              )}
                              title={user.company_profile.approval_status === 'approved' ? 'Onaylı Firma' : 'Onay Bekliyor'}
                            />
                          )}
                        </div>
                        <p className="mt-1 whitespace-nowrap text-[11px] text-muted">
                          {ROLE_LABELS[role] || role} · <span className="font-medium text-primary hover:underline">Profilim</span>
                        </p>
                      </div>
                    </Link>
                    <button
                      type="button"
                      onClick={logout}
                      title="Çıkış Yap"
                      className="ml-0.5 shrink-0 rounded-full p-1.5 text-muted transition hover:bg-slate-200 hover:text-danger"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <Link to={ROUTES.LOGIN} className="whitespace-nowrap px-3 py-2 text-[15px] font-medium text-text transition-colors hover:text-primary">
                    Giriş Yap
                  </Link>
                  <Button as={Link} to={ROUTES.REGISTER} size="sm" className="whitespace-nowrap">Üye Ol</Button>
                </>
              )}
            </div>

            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm text-text hover:bg-surface md:hidden"
              onClick={() => setOpenAt(open ? null : pathname)}
              aria-label="Menüyü aç"
              aria-expanded={open}
              aria-controls="mobile-menu"
            >
              <Menu size={24} />
            </button>
          </div>
        </nav>
      </header>
      <MobileMenu open={open} onClose={() => setOpenAt(null)} />
    </>
  )
}