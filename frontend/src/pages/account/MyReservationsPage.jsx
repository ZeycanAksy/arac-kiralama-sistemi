import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, CarFront, MapPin, Plus, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import * as reservationsApi from '../../api/reservations'
import { Badge, Button, EmptyState, Seo } from '../../components/ui'
import { RESERVATION_STATUS_LABELS, RESERVATION_STATUS_TONES, ROUTES } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'
import { formatPrice } from '../../utils/format'

export default function MyReservationsPage() {
  const [reservations, setReservations] = useState([])
  const [loading, setLoading] = useState(true)

  const loadReservations = async () => {
    setLoading(true)
    try {
      const res = await reservationsApi.listReservations()
      setReservations(res?.results || res || [])
    } catch (err) {
      handleApiError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadReservations()
  }, [])

  const handleCancel = async (id) => {
    if (!window.confirm('Bu rezervasyonu iptal etmek istediğinize emin misiniz?')) return
    try {
      await reservationsApi.cancelReservation(id)
      toast.success('Rezervasyon iptal edildi.')
      loadReservations()
    } catch (err) {
      handleApiError(err)
    }
  }

  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <Seo title="Rezervasyonlarım" />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Rezervasyonlarım</h1>
          <p className="text-sm text-muted">Oluşturduğunuz tüm araç kiralama rezervasyonlarını buradan takip edebilirsiniz.</p>
        </div>
        <Button as={Link} to={ROUTES.VEHICLES} size="sm" className="gap-1.5">
          <Plus className="h-4 w-4" /> Yeni Araç Kirala
        </Button>
      </div>

      {loading ? (
        <p className="text-sm text-muted">Rezervasyonlarınız yükleniyor...</p>
      ) : reservations.length === 0 ? (
        <EmptyState
          icon={CarFront}
          title="Henüz rezervasyonunuz yok"
          description="Filomuzdaki araçları inceleyerek ilk rezervasyonunuzu hemen oluşturabilirsiniz."
          action={<Button as={Link} to={ROUTES.VEHICLES}>Araçları İncele</Button>}
        />
      ) : (
        <div className="space-y-4">
          {reservations.map((r) => {
            const car = r.vehicle || {}
            const canCancel = r.status === 'pending' || r.status === 'approved'
            return (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white p-5 shadow-sm"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-bold text-muted">#{r.id}</span>
                    <h2 className="text-lg font-bold text-text">
                      {car.brand ? `${car.brand} ${car.model}` : `Araç #${r.vehicle_id || ''}`}
                    </h2>
                    <Badge tone={RESERVATION_STATUS_TONES[r.status] || 'neutral'}>
                      {RESERVATION_STATUS_LABELS[r.status] || r.status}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-primary" />
                      {r.start_date} &rarr; {r.end_date}
                    </span>
                    {r.pickup_branch?.name && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-primary" />
                        Alış: {r.pickup_branch.name}
                      </span>
                    )}
                    {r.return_branch?.name && (
                      <span>İade: {r.return_branch.name}</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-xs text-muted">Toplam Tutar</p>
                    <p className="text-lg font-extrabold text-primary">
                      {formatPrice(r.total_price || 0)}
                    </p>
                  </div>

                  {canCancel && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCancel(r.id)}
                      className="gap-1 text-danger"
                    >
                      <XCircle className="h-4 w-4" /> İptal Et
                    </Button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}