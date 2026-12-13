import { ROUTES } from '../../utils/constants'

// Yeni rotalar (Kampanyalar, Şubeler, Kurumsal) sayfa yeniden tasarımında eklenir
export const EXTRA_ROUTES = Object.freeze({
  CAMPAIGNS: '/kampanyalar',
  BRANCHES: '/subeler',
  CORPORATE: '/kurumsal',
})

/** Ana menü (beyaz, yapışkan çubuk) */
export const MAIN_LINKS = [
  { to: ROUTES.HOME, label: 'Araç Kiralama', end: true },
  { to: ROUTES.VEHICLES, label: 'Filomuz' },
  { to: EXTRA_ROUTES.CAMPAIGNS, label: 'Kampanyalar' },
  { to: EXTRA_ROUTES.BRANCHES, label: 'Şubeler' },
  { to: EXTRA_ROUTES.CORPORATE, label: 'Kurumsal' },
  { to: ROUTES.FAQ, label: 'Yardım' },
]

