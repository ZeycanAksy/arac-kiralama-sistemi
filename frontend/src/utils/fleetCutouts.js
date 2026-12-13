import { vehicleSlug } from './vehiclePhotos'

/**
 * Filo vitrini (karusel) için arka planı temizlenmiş araç görselleri: public/images/fleet.
 * Sıra, sınıf çeşitliliği (Ekonomi, Konfor, SUV, Premium...) görünsün diye bilerek karışık.
 */
export const FLEET_ORDER = ['fiat-egea', 'skoda-octavia', 'dacia-duster', 'mercedes-c200', 'hyundai-i20', 'renault-clio']

export const fleetCutout = (vehicle) => {
  const slug = vehicleSlug(vehicle)
  return FLEET_ORDER.includes(slug) ? `/images/fleet/${slug}.webp` : null
}

/** API araç listesinden, kesiti olanları vitrin sırasına göre döndürür */
export function fleetShowcaseItems(vehicles = []) {
  return FLEET_ORDER.map((slug) => vehicles.find((v) => vehicleSlug(v) === slug))
    .filter(Boolean)
    .map((vehicle) => ({ vehicle, src: fleetCutout(vehicle) }))
}
