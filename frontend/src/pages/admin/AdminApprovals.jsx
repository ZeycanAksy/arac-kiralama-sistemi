import { useEffect, useState } from 'react'
import { Building2, CarFront, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'
import * as adminApi from '../../api/admin'
import * as vehiclesApi from '../../api/vehicles'
import { Button, Seo } from '../../components/ui'
import { APPROVAL_STATUS_LABELS } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'

export default function AdminApprovals() {
  const [companyUsers, setCompanyUsers] = useState([])
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAll = async () => {
    setLoading(true)
    try {
      const [usersRes, vehiclesRes] = await Promise.all([
        adminApi.listUsers({ role: 'company_owner', page_size: 200 }),
        vehiclesApi.listVehicles({ page_size: 200 }),
      ])
      const allCompanies = usersRes?.results || usersRes || []
      const allCars = vehiclesRes?.results || vehiclesRes || []

      // Sadece gerçekten onay bekleyen (pending) kayıtları listele
      setCompanyUsers(
        allCompanies.filter((u) => (u.company_profile?.approval_status || 'pending') === 'pending'),
      )
      setVehicles(allCars.filter((v) => v.approval_status === 'pending'))
    } catch (err) {
      handleApiError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleCompanyDecision = async (userId, decision) => {
    try {
      await adminApi.approveCompany(userId, decision)
      toast.success(decision === 'approved' ? 'Firma onaylandı.' : 'Firma reddedildi.')
      loadAll()
    } catch (err) {
      handleApiError(err)
    }
  }

  const handleVehicleDecision = async (vehicleId, decision) => {
    try {
      await adminApi.approveVehicle(vehicleId, decision)
      toast.success(decision === 'approved' ? 'Araç teklifi onaylandı ve vitrine alındı.' : 'Araç teklifi reddedildi.')
      loadAll()
    } catch (err) {
      handleApiError(err)
    }
  }

  return (
    <div className="space-y-8">
      <Seo title="Yönetici Onay Paneli" />

      <div>
        <h1 className="text-2xl font-bold text-text">Onay Bekleyen Başvurular</h1>
        <p className="text-sm text-muted">Onay bekleyen firma sahibi başvurularını ve teklif edilen araçları buradan sonuçlandırabilirsiniz.</p>
      </div>

      {/* 1. Onay Bekleyen Firma Sahibi Başvuruları */}
      <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-text">Onay Bekleyen Firmalar ({companyUsers.length})</h2>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Yükleniyor...</p>
        ) : companyUsers.length === 0 ? (
          <p className="text-sm text-muted">Onay bekleyen firma başvurusu bulunmuyor.</p>
        ) : (
          <div className="space-y-3">
            {companyUsers.map((u) => {
              const cp = u.company_profile
              const status = cp?.approval_status || 'pending'
              return (
                <div key={u.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border p-4">
                  <div>
                    <p className="font-bold text-text">{cp?.company_name || 'Firma Adı Belirtilmemiş'}</p>
                    <p className="text-xs text-muted">
                      E-posta: <span className="font-medium text-text">{u.email}</span> · Yetkili: {u.first_name} {u.last_name} · Şehir: {cp?.city || '-'} · Vergi No: {cp?.tax_number || '-'}
                    </p>
                    <span className="mt-1 inline-block rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                      Durum: {APPROVAL_STATUS_LABELS[status] || status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => handleCompanyDecision(u.id, 'approved')}
                      className="gap-1 bg-emerald-600 hover:bg-emerald-700"
                    >
                      <Check className="h-4 w-4" /> Onayla
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleCompanyDecision(u.id, 'rejected')}
                      className="gap-1 text-danger"
                    >
                      <X className="h-4 w-4" /> Reddet
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* 2. Onay Bekleyen Firma Araç Teklifleri */}
      <section className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <CarFront className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-text">Onay Bekleyen Araç Teklifleri ({vehicles.length})</h2>
        </div>

        {loading ? (
          <p className="text-sm text-muted">Yükleniyor...</p>
        ) : vehicles.length === 0 ? (
          <p className="text-sm text-muted">Onay bekleyen araç teklifi bulunmuyor.</p>
        ) : (
          <div className="space-y-3">
            {vehicles.map((car) => (
              <div key={car.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border p-4">
                <div>
                  <p className="font-bold text-text">
                    {car.brand} {car.model} ({car.year}) — <span className="text-primary">{car.plate}</span>
                  </p>
                  <p className="text-xs text-muted">
                    Teklif Eden Firma: <span className="font-semibold text-text">{car.owner_company || car.owner_email}</span> · Günlük: ₺{car.daily_price} · Şube: {car.branch?.name}
                  </p>
                  <span className="mt-1 inline-block rounded bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">
                    Durum: {APPROVAL_STATUS_LABELS[car.approval_status] || car.approval_status}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleVehicleDecision(car.id, 'approved')}
                    className="gap-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" /> Onayla
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleVehicleDecision(car.id, 'rejected')}
                    className="gap-1 text-danger"
                  >
                    <X className="h-4 w-4" /> Reddet
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}