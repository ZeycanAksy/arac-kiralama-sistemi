import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Copy, Percent, ShieldCheck, Tag } from 'lucide-react'
import toast from 'react-hot-toast'
import { api, unwrap } from '../../api/client'
import * as vehiclesApi from '../../api/vehicles'
import { Seo } from '../../components/ui'
import { DEFAULT_CAMPAIGN_BANNERS, mergeCampaignsWithCoupons } from '../../utils/campaignsData'
import { ROUTES } from '../../utils/constants'
import { formatPrice } from '../../utils/format'
import { vehiclePhoto } from '../../utils/vehiclePhotos'

function pickDistinctVehicles(list, neededCount = 6) {
  const seenModels = new Set()
  const distinct = []

  for (const v of list) {
    const key = `${(v.brand || '').toLowerCase()}-${(v.model || '').toLowerCase()}`
    if (!seenModels.has(key)) {
      seenModels.add(key)
      distinct.push(v)
    }
    if (distinct.length === neededCount) break
  }

  return distinct
}

export default function Campaigns() {
  const [vehicles, setVehicles] = useState([])
  const [campaigns, setCampaigns] = useState(DEFAULT_CAMPAIGN_BANNERS)
  const [copiedCode, setCopiedCode] = useState(null)

  useEffect(() => {
    vehiclesApi
      .listVehicles({ page_size: 30 })
      .then((res) => {
        const raw = res?.results || res || []
        setVehicles(pickDistinctVehicles(raw, 10))
      })
      .catch(() => {})

    // Hem admin hem müşteri için aktif kuponları çekip vitrin kampanyalarıyla eşitler
    unwrap(api.get('/coupons'))
      .then((res) => {
        const list = res?.results || res || []
        setCampaigns(mergeCampaignsWithCoupons(list))
      })
      .catch(() => {
        // Endpoint sadece admin yetkisine açıksa admin endpoint'ini dener, yoksa varsayılanları korur
        unwrap(api.get('/admin/coupons'))
          .then((res) => {
            const list = res?.results || res || []
            setCampaigns(mergeCampaignsWithCoupons(list))
          })
          .catch(() => {})
      })
  }, [])

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code)
    setCopiedCode(code)
    toast.success(`"${code}" kupon kodu kopyalandı!`)
    setTimeout(() => setCopiedCode(null), 2500)
  }

  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <Seo title="Kampanyalar" />

      {/* Üst Başlık */}
      <div className="mb-8">
        <p className="text-xs font-medium text-muted">Ana sayfa &rsaquo; Kampanyalar</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-text">Kampanyalar ve Ayrıcalıklar</h1>
        <p className="mt-1 text-sm text-muted">
          Filomuzdaki araçlarda geçerli güncel indirim fırsatları ve avantajlı kiralama paketleri.
        </p>
      </div>

      {/* Görselli Afiş Kartları */}
      <div className="grid gap-6 md:grid-cols-3">
        {campaigns.map((item, idx) => {
          const vehicle = vehicles.length > 0 ? vehicles[idx % vehicles.length] : null
          const vehicleImg = vehicle ? vehiclePhoto(vehicle) : '/images/hero-arac.webp'
          const vehicleLabel = vehicle
            ? `${vehicle.brand} ${vehicle.model} · ${formatPrice(vehicle.daily_price, { round: true })}/gün`
            : 'Tüm Segmentlerde Geçerli'

          return (
            <div
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              {/* Afiş Üst Görsel & Degrade Alanı */}
              <div className={`relative flex min-h-[340px] flex-col justify-between bg-gradient-to-b ${item.gradient} p-6 text-center text-white`}>
                <div className="space-y-2">
                  <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold tracking-wider uppercase backdrop-blur-sm">
                    {item.badge}
                  </span>
                  <h2 className="text-xl font-extrabold leading-snug drop-shadow-sm">{item.title}</h2>
                </div>

                {/* Orta İndirim Vurgusu */}
                <div className="my-3 rounded-xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
                  <p className="text-3xl font-black tracking-tight text-white drop-shadow">{item.highlight}</p>
                  <p className="mt-0.5 text-xs font-semibold text-amber-200">{item.subHighlight}</p>
                </div>

                {/* Bahsedilen Aracın Kendi Görseli */}
                <div className="relative mx-auto mt-1 w-full overflow-hidden rounded-xl border border-white/20 bg-white shadow-lg">
                  <img
                    src={vehicleImg}
                    alt={vehicle ? `${vehicle.brand} ${vehicle.model}` : item.footerTitle}
                    className="h-36 w-full object-contain p-2 transition duration-500 group-hover:scale-105"
                  />
                  <div className="bg-slate-900/90 px-3 py-1.5 text-[11px] font-medium text-white">
                    {vehicleLabel}
                  </div>
                </div>
              </div>

              {/* Afiş Alt Bilgi & Kupon Kopyalama */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-base font-bold text-text">{item.footerTitle}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3.5">
                  <button
                    type="button"
                    onClick={() => copyCode(item.code)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-primary/50 bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary transition hover:bg-primary/10"
                  >
                    {copiedCode === item.code ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {item.code}
                  </button>

                  <Link
                    to={vehicle ? ROUTES.vehicle(vehicle.id) : ROUTES.VEHICLES}
                    className="inline-flex items-center gap-1 text-xs font-bold text-text transition hover:text-primary"
                  >
                    {vehicle ? 'Aracı İncele' : 'Araçları Gör'} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Alt Bilgilendirme Şeridi */}
      <div className="mt-10 grid gap-4 rounded-2xl border border-border bg-slate-50 p-6 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Percent className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text">Otomatik Paket Hesaplama</h4>
            <p className="mt-0.5 text-xs text-muted">9 günlük kiralamada 1 hafta + 2 gün en ucuz tarife uygulanır.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Tag className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text">Anında Kupon İndirimi</h4>
            <p className="mt-0.5 text-xs text-muted">Rezervasyon adımında kupon kodunu girin, toplam tutardan düşsün.</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text">Şeffaf Fiyat Garantisi</h4>
            <p className="mt-0.5 text-xs text-muted">Ödeme öncesi tüm ek hizmet ve sigorta kalemleri net görünür.</p>
          </div>
        </div>
      </div>
    </div>
  )
}