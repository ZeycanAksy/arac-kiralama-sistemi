import { useMemo, useState } from 'react'
import { SearchX, SlidersHorizontal } from 'lucide-react'
import BookingPanel from '../../components/booking/BookingPanel'
import { Badge, Button, Container, EmptyState, ErrorState, Modal, PageBanner, Pagination, Seo, VehicleCardSkeleton } from '../../components/ui'
import VehicleFilters from '../../components/vehicle/VehicleFilters'
import VehicleRow from '../../components/vehicle/VehicleRow'
import { useCategories, useVehicleList } from '../../hooks/queries'
import { firstErrorMessage } from '../../utils/errors'
import { useUrlFilters } from '../../hooks/useUrlFilters'
import { PAGE_SIZE, ROUTES } from '../../utils/constants'
import { formatDate } from '../../utils/format'
import { pageCountOf } from '../../utils/pagination'
import { activeFilterCount, hasTripDates, tripQuery } from '../../utils/vehicleFilters'

export default function Vehicles() {
  const { filters, setFilters, clearFilters } = useUrlFilters()
  const [drawer, setDrawer] = useState(false)
  const { data: categories = [] } = useCategories()

  const { start, end, pickup_branch, return_branch, age } = filters
  const isBranchSelected = Boolean(pickup_branch)

  // Şube seçilmediyse modelleri tekilleştirebilmek için daha geniş havuz çek
  const effectivePageSize = isBranchSelected ? PAGE_SIZE : 100
  const page = Number(filters.page) || 1
  const { data, isLoading, isError, error, refetch, isFetching, isPlaceholderData } = useVehicleList(
    isBranchSelected ? filters : { ...filters, page: 1 },
    effectivePageSize,
  )

  const trip = useMemo(() => ({ start, end, pickup_branch, return_branch, age }), [start, end, pickup_branch, return_branch, age])
  const query = tripQuery(filters)
  const filterCount = activeFilterCount(filters)
  const dated = hasTripDates(filters)
  const driverAge = age ? Number(age) : undefined

  const clearTrip = () => setFilters({ start: '', end: '', pickup_branch: '', return_branch: '' })

  // Şube seçilmemişse aynı marka-modelleri tekilleştir (en ucuz olanı temsilî göster)
  const displayedVehicles = useMemo(() => {
    const rawList = data?.results || []
    if (isBranchSelected) return rawList

    const map = new Map()
    for (const v of rawList) {
      const key = `${v.brand?.toLowerCase()}-${v.model?.toLowerCase()}`
      const existing = map.get(key)
      if (!existing) {
        map.set(key, { ...v, _branchCount: 1 })
      } else {
        const isCheaper = Number(v.daily_price) < Number(existing.daily_price)
        const chosen = isCheaper ? v : existing
        map.set(key, { ...chosen, _branchCount: (existing._branchCount || 1) + 1 })
      }
    }
    return Array.from(map.values())
  }, [data?.results, isBranchSelected])

  const totalCount = isBranchSelected ? (data?.count ?? 0) : displayedVehicles.length

  return (
    <>
      <Seo title="Araçlarımız" description="Müsait araçları filtreleyin, fiyatları karşılaştırın ve hemen rezerve edin." />
      <PageBanner
        title="Araçlarımız"
        description={dated ? `${formatDate(start)} – ${formatDate(end)} tarihleri için müsait araçlar` : 'Tarih seçerek yalnızca müsait araçları görebilirsiniz.'}
        breadcrumbs={[{ label: 'Ana sayfa', to: ROUTES.HOME }, { label: 'Araçlarımız' }]}
      >
        <div className="mt-6">
          <BookingPanel compact initial={trip} onSubmit={setFilters} submitLabel={dated ? 'Güncelle' : 'Müsait Araçları Göster'} />
          {dated && (
            <button type="button" className="mt-3 text-sm font-semibold text-primary hover:underline" onClick={clearTrip}>
              Tarih seçimini kaldır
            </button>
          )}
        </div>
      </PageBanner>

      <Container className="py-10">
        <div className="grid gap-8 lg:grid-cols-[17rem_1fr]">
          {/* Masaüstü filtre paneli */}
          <aside className="hidden lg:block" aria-label="Filtreler">
            <div className="sticky top-24 rounded-md border border-border bg-white p-5 shadow-card">
              <VehicleFilters filters={filters} categories={categories} onChange={setFilters} onClear={clearFilters} />
            </div>
          </aside>

          <section aria-label="Araç listesi" aria-busy={isFetching}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted" aria-live="polite">
                {isLoading ? (
                  'Araçlar yükleniyor…'
                ) : (
                  <>
                    <strong className="text-text">{totalCount}</strong> {isBranchSelected ? 'araç bulundu' : 'farklı model bulundu'}
                  </>
                )}
              </p>
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setDrawer(true)} leftIcon={<SlidersHorizontal size={16} />}>
                Filtrele{filterCount > 0 && <Badge tone="accent" className="ml-1">{filterCount}</Badge>}
              </Button>
            </div>

            {isError ? (
              <ErrorState onRetry={refetch} title="Araçlar yüklenemedi" message={firstErrorMessage(error)} />
            ) : isLoading ? (
              <div className="space-y-4">{Array.from({ length: 4 }, (_, i) => <VehicleCardSkeleton key={i} />)}</div>
            ) : displayedVehicles.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="Aramanıza uygun araç bulunamadı"
                description={data.message ?? 'Filtreleri değiştirip tekrar deneyebilirsiniz.'}
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    {filterCount > 0 && <Button onClick={clearFilters}>Filtreleri temizle</Button>}
                    {dated && <Button variant="outline" onClick={clearTrip}>Tarih seçimini kaldır</Button>}
                  </div>
                }
              />
            ) : (
              <>
                <div className={`space-y-4 transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}>
                  {displayedVehicles.map((v) => (
                    <VehicleRow key={v.id} vehicle={v} query={query} driverAge={driverAge} />
                  ))}
                </div>
                {isBranchSelected && (
                  <Pagination
                    page={page}
                    pageCount={pageCountOf(data.count, PAGE_SIZE)}
                    onChange={(p) => {
                      setFilters({ page: p }, { keepPage: true })
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                    className="mt-10"
                  />
                )}
              </>
            )}
          </section>
        </div>

        {/* Mobil filtre çekmecesi */}
        <Modal
          open={drawer}
          onClose={() => setDrawer(false)}
          title="Filtreler"
          size="md"
          footer={<Button fullWidth onClick={() => setDrawer(false)}>{data ? `${totalCount} aracı göster` : 'Sonuçları göster'}</Button>}
        >
          <VehicleFilters filters={filters} categories={categories} onChange={setFilters} onClear={clearFilters} />
        </Modal>
      </Container>
    </>
  )
}