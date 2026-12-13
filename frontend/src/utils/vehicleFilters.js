/**
 * Araç arama filtreleri URL query parametrelerinde tutulur (paylaşılabilir bağlantı).
 * Parametre adları backend ile aynıdır: /vehicles ve /vehicles/available.
 */

export const FILTER_KEYS = [
  'age', 'category', 'body_type', 'transmission', 'fuel', 'min_price', 'max_price', 'min_seats', 'ordering', 'search',
  'start', 'end', 'pickup_branch', 'return_branch', 'page',
]

// Rezervasyon tarih/şube bilgisi: araç kartlarından detay ve rezervasyon sayfasına taşınır
export const TRIP_KEYS = ['start', 'end', 'pickup_branch', 'return_branch', 'age']

export const PRICE_MIN = 0
export const PRICE_MAX = 6000
export const PRICE_STEP = 100

export const SORT_OPTIONS = [
  { value: '', label: 'Önerilen' },
  { value: 'daily_price', label: 'Fiyat: düşükten yükseğe' },
  { value: '-daily_price', label: 'Fiyat: yüksekten düşüğe' },
  { value: '-year', label: 'Model yılı: yeniden eskiye' },
  { value: 'brand', label: 'Marka: A-Z' },
]

export function parseFilters(searchParams) {
  const filters = {}
  for (const key of FILTER_KEYS) {
    const value = searchParams.get(key)
    if (value) filters[key] = value
  }
  return filters
}

/** Filtre nesnesini URLSearchParams'a çevirir; boş değerleri atar */
export function toSearchParams(filters) {
  const params = new URLSearchParams()
  for (const key of FILTER_KEYS) {
    const value = filters[key]
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  return params
}

/** Sayfa dışındaki aktif filtre sayısı (rozet için) */
export function activeFilterCount(filters) {
  return ['category', 'body_type', 'transmission', 'fuel', 'min_price', 'max_price', 'min_seats'].filter((k) => filters[k]).length
}

export const hasTripDates = (filters) => Boolean(filters.start && filters.end)

/** Detay / rezervasyon bağlantısına taşınacak tarih + şube sorgusu ("?start=...") */
export function tripQuery(filters) {
  const params = new URLSearchParams()
  for (const key of TRIP_KEYS) if (filters[key]) params.set(key, filters[key])
  const q = params.toString()
  return q ? `?${q}` : ''
}

/** Liste isteği için API parametreleri. Tarih varsa /vehicles/available, yoksa /vehicles kullanılır. */
export function toApiParams(filters, pageSize) {
  // return_branch ve age yalnızca arayüz içindir: sunucuya gönderilmez
  const { return_branch: _returnBranch, age: _age, ...rest } = filters
  const params = { ...rest, page_size: pageSize }
  if (!hasTripDates(filters)) {
    delete params.start
    delete params.end
    delete params.pickup_branch
    if (filters.pickup_branch) params.branch = filters.pickup_branch // tarih yokken şubeye göre süz
  }
  return params
}
