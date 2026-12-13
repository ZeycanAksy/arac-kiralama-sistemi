import { format, parse, isValid, startOfDay } from 'date-fns'
import { tr } from 'date-fns/locale'

const currency = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 2 })
const currencyRound = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 })

/** "1500.00" (backend string) -> "₺1.500,00". Hesap yapmaz, yalnızca gösterir. */
export function formatPrice(value, { round = false } = {}) {
  const n = Number(value)
  if (value === null || value === undefined || value === '' || Number.isNaN(n)) return '-'
  return (round ? currencyRound : currency).format(n)
}

/** Backend tarihi "2026-11-10" (veya ISO zaman damgası) -> Date (yerel saat, saat dilimi kayması yok) */
export function fromApiDate(value) {
  if (!value) return null
  if (value instanceof Date) return value
  const d = String(value).length <= 10 ? parse(value, 'yyyy-MM-dd', new Date()) : new Date(value)
  return isValid(d) ? d : null
}

/** Date -> "2026-11-10". toISOString() KULLANILMAZ: UTC'ye çevirip günü bir geri kaydırabilir. */
export function toApiDate(date) {
  return date && isValid(date) ? format(date, 'yyyy-MM-dd') : ''
}

export function formatDate(value, pattern = 'd MMM yyyy') {
  const d = fromApiDate(value)
  return d ? format(d, pattern, { locale: tr }) : '-'
}

export function formatDateTime(value) {
  return formatDate(value, 'd MMM yyyy HH:mm')
}

/** 18400 -> "18.400 km" */
export const formatKm = (km) => (Number.isFinite(Number(km)) ? `${new Intl.NumberFormat('tr-TR').format(Number(km))} km` : '-')

export const today = () => startOfDay(new Date())

export function initials(firstName = '', lastName = '') {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || '?'
}

export const fullName = (user) => [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.email || ''

/** Boş string'leri ayıklayıp query parametresi nesnesi üretir */
export function cleanParams(params) {
  return Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined),
  )
}
