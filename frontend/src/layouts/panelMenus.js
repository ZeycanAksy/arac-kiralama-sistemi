import {
  Building2,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  PackagePlus,
  Star,
  Tag,
  Ticket,
  Users,
} from 'lucide-react'
import { ROUTES } from '../utils/constants'

export const STAFF_MENU = [
  { to: ROUTES.STAFF, label: 'Günlük Özet', icon: Gauge, end: true },
  { to: ROUTES.STAFF_PENDING, label: 'Bekleyen Talepler', icon: Inbox },
  { to: ROUTES.STAFF_OPERATIONS, label: 'Teslim ve İade', icon: ClipboardCheck },
]

export const ADMIN_MENU = [
  { to: ROUTES.ADMIN_APPROVALS, label: 'Firma & Araç Onayları', icon: CheckCircle2 },
  { to: ROUTES.ADMIN, label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: ROUTES.ADMIN_VEHICLES, label: 'Araçlar', icon: CarFront },
  { to: ROUTES.ADMIN_CATEGORIES, label: 'Kategoriler', icon: Tag },
  { to: ROUTES.ADMIN_BRANCHES, label: 'Şubeler', icon: Building2 },
  { to: ROUTES.ADMIN_EXTRAS, label: 'Ek Hizmetler', icon: PackagePlus },
  { to: ROUTES.ADMIN_COUPONS, label: 'Kampanyalar', icon: Ticket },
  { to: ROUTES.ADMIN_RESERVATIONS, label: 'Rezervasyonlar', icon: CalendarCheck },
  { to: ROUTES.ADMIN_USERS, label: 'Kullanıcılar', icon: Users },
  { to: ROUTES.ADMIN_REVIEWS, label: 'Yorumlar', icon: Star },
  { to: ROUTES.ADMIN_MESSAGES, label: 'Mesajlar', icon: MessageSquare },
]