import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarCheck, CarFront, CheckCircle2, RefreshCw, TrendingUp, Users } from 'lucide-react'
import * as adminApi from '../../api/admin'
import * as vehiclesApi from '../../api/vehicles'
import { Badge, Button, Seo } from '../../components/ui'
import { RESERVATION_STATUS_LABELS, RESERVATION_STATUS_TONES, ROUTES } from '../../utils/constants'
import { formatPrice } from '../../utils/format'

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalVehicles: 0,
    totalUsers: 0,
    totalReservations: 0,
    pendingApprovals: 0,
    totalRevenue: 0,
  })
  const [recentReservations, setRecentReservations] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchDashboardData = useCallback((silent = false) => {
    if (silent) setRefreshing(true)
    else setLoading(true)

    Promise.all([
      vehiclesApi.listVehicles({ page_size: 200 }),
      adminApi.listUsers({ page_size: 200 }),
      adminApi.listAllReservations({ page_size: 200 }),
    ])
      .then(([vRes, uRes, rRes]) => {
        const cars = vRes?.results || vRes || []
        const users = uRes?.results || uRes || []
        const reservations = rRes?.results || rRes || []

        const pendingCompanies = users.filter(
          (u) => u.role === 'company_owner' && u.company_profile?.approval_status === 'pending',
        ).length
        const pendingVehicles = cars.filter((c) => c.approval_status === 'pending').length
        const revenue = reservations
          .filter((r) => r.status !== 'cancelled')
          .reduce((acc, r) => acc + Number(r.total_price || 0), 0)

        setStats({
          totalVehicles: vRes?.count ?? cars.length,
          totalUsers: uRes?.count ?? users.length,
          totalReservations: rRes?.count ?? reservations.length,
          pendingApprovals: pendingCompanies + pendingVehicles,
          totalRevenue: revenue,
        })
        setRecentReservations(reservations.slice(0, 6))
      })
      .catch(() => {})
      .finally(() => {
        setLoading(false)
        setRefreshing(false)
      })
  }, [])

  useEffect(() => {
    fetchDashboardData(false)

    // Tarayıcı sekmesine geri dönüldüğünde istatistikleri otomatik yenile
    const onFocus = () => fetchDashboardData(true)
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [fetchDashboardData])

  const cards = [
    { label: 'Toplam Araç', value: stats.totalVehicles, icon: CarFront, color: 'text-sky-600 bg-sky-50' },
    { label: 'Kayıtlı Kullanıcı', value: stats.totalUsers, icon: Users, color: 'text-indigo-600 bg-indigo-50' },
    { label: 'Toplam Rezervasyon', value: stats.totalReservations, icon: CalendarCheck, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'Bekleyen Onay', value: stats.pendingApprovals, icon: CheckCircle2, color: 'text-amber-600 bg-amber-50' },
    { label: 'Toplam Ciro', value: formatPrice(stats.totalRevenue, { round: true }), icon: TrendingUp, color: 'text-primary bg-primary/10' },
  ]

  return (
    <div className="space-y-8">
      <Seo title="Yönetim Dashboard" />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">Yönetim Paneli Özeti</h1>
          <p className="text-sm text-muted">Sistemdeki aktif araçlar, rezervasyonlar ve onay bekleyen işlemler.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="gap-1.5"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Yenile
          </Button>
          <Button as={Link} to={ROUTES.ADMIN_APPROVALS} size="sm">
            Onay Bekleyenlere Git ({stats.pendingApprovals})
          </Button>
        </div>
      </div>

      {/* İstatistik Kartları */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => {
          const Icon = c.icon
          return (
            <div key={c.label} className="rounded-xl border border-border bg-white p-5 shadow-sm">
              <div className={`inline-flex h-10 w-10 items-center justify-center rounded-lg ${c.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-3 text-xs font-medium text-muted">{c.label}</p>
              <p className="mt-1 text-2xl font-extrabold text-text">{loading ? '...' : c.value}</p>
            </div>
          )
        })}
      </div>

      {/* Son Rezervasyonlar */}
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-text">Son Rezervasyonlar</h2>
          <Link to={ROUTES.ADMIN_RESERVATIONS} className="text-xs font-semibold text-primary hover:underline">
            Tümünü Yönet &rarr;
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Yükleniyor...</p>
        ) : recentReservations.length === 0 ? (
          <p className="text-sm text-muted">Henüz rezervasyon kaydı bulunmuyor.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs uppercase text-muted">
                <tr>
                  <th className="py-3 pr-4">No</th>
                  <th className="py-3 pr-4">Müşteri</th>
                  <th className="py-3 pr-4">Araç</th>
                  <th className="py-3 pr-4">Tarih</th>
                  <th className="py-3 pr-4">Tutar</th>
                  <th className="py-3">Durum</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {recentReservations.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 pr-4 font-semibold">#{r.id}</td>
                    <td className="py-3 pr-4">{r.user?.email || r.customer_email || '-'}</td>
                    <td className="py-3 pr-4 font-medium">
                      {r.vehicle ? `${r.vehicle.brand} ${r.vehicle.model}` : '-'}
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted">
                      {r.start_date} / {r.end_date}
                    </td>
                    <td className="py-3 pr-4 font-bold text-primary">{formatPrice(r.total_price || 0)}</td>
                    <td className="py-3">
                      <Badge tone={RESERVATION_STATUS_TONES[r.status] || 'neutral'}>
                        {RESERVATION_STATUS_LABELS[r.status] || r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}