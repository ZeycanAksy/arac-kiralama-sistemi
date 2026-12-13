import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Calendar, CheckCircle2, CreditCard, MapPin, ShieldCheck, Tag } from 'lucide-react'
import toast from 'react-hot-toast'
import * as reservationsApi from '../../api/reservations'
import * as vehiclesApi from '../../api/vehicles'
import { Button, Input, Seo, VehicleImage } from '../../components/ui'
import { ROUTES } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'
import { formatPrice } from '../../utils/format'
import { vehiclePhoto } from '../../utils/vehiclePhotos'

export default function CheckoutPage() {
  const { aracId } = useParams()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const stateData = location.state || {}
  const [vehicle, setVehicle] = useState(stateData.vehicle || null)
  const [branches, setBranches] = useState([])
  const [extraServices, setExtraServices] = useState([])

  const [startDate, setStartDate] = useState(stateData.start_date || searchParams.get('start') || '')
  const [endDate, setEndDate] = useState(stateData.end_date || searchParams.get('end') || '')
  const [returnBranchId, setReturnBranchId] = useState(
    String(stateData.return_branch || searchParams.get('return_branch') || ''),
  )
  const [selectedExtras, setSelectedExtras] = useState(
    stateData.extra_service_ids ||
      (searchParams.get('extras') ? searchParams.get('extras').split(',').map(Number).filter(Boolean) : []),
  )
  const [couponCode, setCouponCode] = useState('')
  const [quoteData, setQuoteData] = useState(null)
  const [quoteError, setQuoteError] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [cardNumber, setCardNumber] = useState('4532 0151 1283 0366')
  const [cardExpiry, setCardExpiry] = useState('12/29')
  const [cardCvv, setCardCvv] = useState('123')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([
      vehiclesApi.getVehicle(aracId),
      vehiclesApi.listBranches(),
      vehiclesApi.listExtraServices(),
    ])
      .then(([vRes, bRes, eRes]) => {
        setVehicle(vRes)
        setBranches(bRes?.results || bRes || [])
        setExtraServices(eRes?.results || eRes || [])
        if (!returnBranchId && vRes?.branch?.id) {
          setReturnBranchId(String(vRes.branch.id))
        }
      })
      .catch((err) => handleApiError(err))
  }, [aracId])

  const buildPayload = () => ({
    vehicle: Number(aracId),
    pickup_branch: vehicle.branch.id,
    return_branch: Number(returnBranchId || vehicle.branch.id),
    start_date: startDate,
    end_date: endDate,
    extras: selectedExtras.map((id) => ({ extra_service: Number(id), quantity: 1 })),
    ...(couponCode.trim() ? { coupon_code: couponCode.trim() } : {}),
  })

  useEffect(() => {
    if (!vehicle || !startDate || !endDate) return
    setQuoteError(null)
    reservationsApi
      .quote(buildPayload())
      .then((res) => setQuoteData(res))
      .catch((err) => {
        setQuoteData(null)
        setQuoteError(err?.response?.data?.detail || 'Fiyat hesaplanamadı.')
      })
  }, [vehicle, startDate, endDate, returnBranchId, selectedExtras, couponCode, aracId])

  const toggleExtra = (id) => {
    setSelectedExtras((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleComplete = async (e) => {
    e.preventDefault()
    if (!startDate || !endDate) {
      toast.error('Lütfen teslim alma ve iade tarihlerini seçin.')
      return
    }
    setSubmitting(true)
    try {
      const created = await reservationsApi.createReservation(buildPayload())

      if (created?.id) {
        await reservationsApi.payReservation(
          created.id,
          paymentMethod === 'card'
            ? { method: 'card', card_number: cardNumber, card_expiry: cardExpiry, card_cvv: cardCvv }
            : { method: 'cash' },
        )
      }

      toast.success('Rezervasyonunuz başarıyla oluşturuldu!')
      navigate(ROUTES.MY_RESERVATIONS)
    } catch (err) {
      handleApiError(err)
    } finally {
      setSubmitting(false)
    }
  }

  if (!vehicle) {
    return <div className="mx-auto max-w-site px-4 py-12 text-sm text-muted">Araç bilgileri yükleniyor...</div>
  }

  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <Seo title="Rezervasyonu Tamamla" />

      <Link to={ROUTES.vehicle(vehicle.id)} className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-text">
        <ArrowLeft className="h-4 w-4" /> Araç detayına dön
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sol Form */}
        <form onSubmit={handleComplete} className="space-y-6 lg:col-span-7">
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <h1 className="text-xl font-bold text-text">Rezervasyon Bilgileri</h1>
            <p className="mt-1 text-sm text-muted">Tarih, şube ve ek hizmet tercihlerinizi onaylayın.</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-text">Teslim Alma Tarihi</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-text">İade Tarihi</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-sm font-medium text-text">İade Şubesi</label>
              <select
                value={returnBranchId}
                onChange={(e) => setReturnBranchId(e.target.value)}
                className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.city})
                  </option>
                ))}
              </select>
            </div>

            {extraServices.length > 0 && (
              <div className="mt-5">
                <p className="mb-2 text-sm font-semibold text-text">Ek Hizmetler</p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {extraServices.map((ex) => (
                    <label
                      key={ex.id}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-border p-3 text-sm hover:bg-slate-50"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={selectedExtras.includes(ex.id)}
                          onChange={() => toggleExtra(ex.id)}
                          className="h-4 w-4 accent-primary"
                        />
                        {ex.name}
                      </span>
                      <span className="font-semibold text-primary">
                        {formatPrice(ex.price_per_day, { round: true })}/gün
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Kupon ve Ödeme */}
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-text">Kupon &amp; Ödeme Yöntemi</h2>

            <div className="mt-4">
              <Input
                label="İndirim Kuponu (İsteğe bağlı)"
                icon={Tag}
                placeholder="Örn. HOSGELDIN10"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  paymentMethod === 'card' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text'
                }`}
              >
                <CreditCard className="h-4 w-4" /> Kredi / Banka Kartı
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-sm font-semibold ${
                  paymentMethod === 'cash' ? 'border-primary bg-primary/5 text-primary' : 'border-border text-text'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" /> Şubede Ödeme
              </button>
            </div>

            {paymentMethod === 'card' && (
              <div className="mt-4 grid gap-3 rounded-lg border border-border bg-slate-50 p-4 sm:grid-cols-3">
                <div className="sm:col-span-3">
                  <Input
                    label="Kart Numarası (Test Kartı Hazır)"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                  />
                </div>
                <Input
                  label="Son Kullanma (AA/YY)"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                />
                <Input
                  label="CVV"
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                />
              </div>
            )}

            {quoteError && (
              <p className="mt-4 rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-danger">{quoteError}</p>
            )}

            <div className="mt-6">
              <Button type="submit" size="lg" fullWidth loading={submitting}>
                Rezervasyonu Onayla
              </Button>
            </div>
          </div>
        </form>

        {/* Sağ Özet Kartı */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="overflow-hidden rounded-lg border border-border">
              <VehicleImage src={vehiclePhoto(vehicle)} alt={`${vehicle.brand} ${vehicle.model}`} ratio="aspect-[16/9]" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-text">
              {vehicle.brand} {vehicle.model} ({vehicle.year})
            </h2>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
              <MapPin className="h-3.5 w-3.5" /> Alış Şubesi: {vehicle.branch?.name} ({vehicle.branch?.city})
            </p>
            {startDate && endDate && (
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                <Calendar className="h-3.5 w-3.5" /> {startDate} &rarr; {endDate}
              </p>
            )}

            <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Günlük Tarife</span>
                <span>{formatPrice(vehicle.daily_price)}</span>
              </div>
              {quoteData?.days && (
                <div className="flex justify-between text-muted">
                  <span>Araç Kirası ({quoteData.days} gün)</span>
                  <span>{formatPrice(quoteData.base_price)}</span>
                </div>
              )}
              {Number(quoteData?.extras_price || 0) > 0 && (
                <div className="flex justify-between text-muted">
                  <span>Ek Hizmetler</span>
                  <span>+{formatPrice(quoteData.extras_price)}</span>
                </div>
              )}
              {Number(quoteData?.discount_amount || 0) > 0 && (
                <div className="flex justify-between font-medium text-emerald-600">
                  <span>Kupon İndirimi</span>
                  <span>-{formatPrice(quoteData.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-text">
                <span>Toplam Tutar</span>
                <span className="text-primary">
                  {quoteData?.total_price ? formatPrice(quoteData.total_price) : formatPrice(vehicle.daily_price)}
                </span>
              </div>
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Ücretsiz iptal ve 7/24 yol yardım güvencesi.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}