import { fold } from './text'

const KNOWN = new Set([
  'audi-a4',
  'bmw-320i',
  'dacia-duster',
  'fiat-egea',
  'hyundai-i20',
  'mercedes-c200',
  'nissan-qashqai',
  'peugeot-3008',
  'renault-clio',
  'renault-megane',
  'skoda-octavia',
  'tesla-model-y',
  'toyota-corolla',
  'volkswagen-passat',
])

const ALIASES = {
  'mercedes-benz-c200': 'mercedes-c200',
  'mercedes-benz-c-200': 'mercedes-c200',
}

const BODY_FALLBACKS = {
  suv: 'nissan-qashqai',
  hatchback: 'renault-clio',
  sedan: 'toyota-corolla',
}

export const vehicleSlug = (v) =>
  fold(`${v.brand} ${v.model}`).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function vehiclePhoto(vehicle) {
  if (!vehicle) return null
  if (vehicle.image) return vehicle.image

  const rawKey = vehicleSlug(vehicle)
  const key = ALIASES[rawKey] || rawKey

  if (KNOWN.has(key)) {
    return `/images/vehicles/${key}.webp`
  }

  const fallback = BODY_FALLBACKS[vehicle.body_type] || 'fiat-egea'
  return `/images/vehicles/${fallback}.webp`
}