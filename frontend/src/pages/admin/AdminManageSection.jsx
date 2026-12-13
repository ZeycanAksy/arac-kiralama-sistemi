import { useEffect, useState } from 'react'
import { Check, Percent, Plus, Tag, Trash2, X } from 'lucide-react'
import toast from 'react-hot-toast'
import * as adminApi from '../../api/admin'
import * as reservationsApi from '../../api/reservations'
import * as vehiclesApi from '../../api/vehicles'
import { Badge, Button, Input, Seo } from '../../components/ui'
import { mergeCampaignsWithCoupons } from '../../utils/campaignsData'
import {
  APPROVAL_STATUS_LABELS,
  RESERVATION_STATUS_LABELS,
  RESERVATION_STATUS_TONES,
  ROLE_LABELS,
} from '../../utils/constants'
import { handleApiError } from '../../utils/errors'
import { formatPrice } from '../../utils/format'

export default function AdminManageSection({ section }) {
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({})

  const TITLES = {
    vehicles: 'Araç Yönetimi',
    categories: 'Kategori Yönetimi',
    branches: 'Şube Yönetimi',
    extras: 'Ek Hizmet Yönetimi',
    coupons: 'Kampanya & Kupon Yönetimi',
    reservations: 'Tüm Rezervasyonlar',
    users: 'Kullanıcı Yönetimi',
    reviews: 'Müşteri Yorumları',
    messages: 'İletişim Mesajları',
  }

  const loadData = async () => {
    setLoading(true)
    setShowCreate(false)
    setForm({})
    try {
      if (section === 'vehicles') {
        const [vRes, cRes, bRes] = await Promise.all([
          vehiclesApi.listVehicles(),
          vehiclesApi.listCategories(),
          vehiclesApi.listBranches(),
        ])
        const cats = cRes?.results || cRes || []
        const brs = bRes?.results || bRes || []
        setItems(vRes?.results || vRes || [])
        setCategories(cats)
        setBranches(brs)
        setForm({
          brand: '',
          model: '',
          year: new Date().getFullYear(),
          plate: '',
          transmission: 'automatic',
          fuel: 'petrol',
          seats: 5,
          body_type: 'sedan',
          mileage: 0,
          daily_price: '',
          weekly_price: '',
          monthly_price: '',
          category_id: cats[0]?.id || '',
          branch_id: brs[0]?.id || '',
        })
      } else if (section === 'categories') {
        const res = await adminApi.categoriesApi.list()
        setItems(res?.results || res || [])
        setForm({ name: '', description: '', min_age: 21, min_license_years: 1 })
      } else if (section === 'branches') {
        const res = await adminApi.branchesApi.list()
        setItems(res?.results || res || [])
        setForm({ name: '', city: '', address: '', phone: '' })
      } else if (section === 'extras') {
        const res = await adminApi.extraServicesApi.list()
        setItems(res?.results || res || [])
        setForm({ name: '', description: '', price_per_day: '', is_active: true })
      } else if (section === 'coupons') {
        const res = await adminApi.couponsApi.list()
        setItems(res?.results || res || [])
        setForm({ code: '', discount_type: 'percent', value: 10, is_active: true })
      } else if (section === 'reservations') {
        const res = await adminApi.listAllReservations()
        setItems(res?.results || res || [])
      } else if (section === 'users') {
        const res = await adminApi.listUsers()
        setItems(res?.results || res || [])
      } else if (section === 'reviews') {
        const res = await adminApi.listAllReviews()
        setItems(res?.results || res || [])
      } else if (section === 'messages') {
        const res = await adminApi.listContactMessages()
        setItems(res?.results || res || [])
      }
    } catch (err) {
      handleApiError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [section])

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      if (section === 'vehicles') {
        await adminApi.saveVehicle(null, {
          ...form,
          year: Number(form.year),
          seats: Number(form.seats),
          mileage: Number(form.mileage),
          category_id: Number(form.category_id),
          branch_id: Number(form.branch_id),
        })
      } else if (section === 'categories') {
        await adminApi.categoriesApi.create({
          ...form,
          min_age: Number(form.min_age),
          min_license_years: Number(form.min_license_years),
        })
      } else if (section === 'branches') {
        await adminApi.branchesApi.create(form)
      } else if (section === 'extras') {
        await adminApi.extraServicesApi.create({
          ...form,
          price_per_day: Number(form.price_per_day),
        })
      } else if (section === 'coupons') {
        await adminApi.couponsApi.create({
          ...form,
          code: form.code.toUpperCase().trim(),
          value: Number(form.value),
        })
      }
      toast.success('Kayıt başarıyla eklendi.')
      loadData()
    } catch (err) {
      handleApiError(err)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Bu kaydı silmek istediğinize emin misiniz?')) return
    try {
      if (section === 'vehicles') await adminApi.deleteVehicle(id)
      else if (section === 'categories') await adminApi.categoriesApi.remove(id)
      else if (section === 'branches') await adminApi.branchesApi.remove(id)
      else if (section === 'extras') await adminApi.extraServicesApi.remove(id)
      else if (section === 'coupons') await adminApi.couponsApi.remove(id)
      else if (section === 'reviews') await adminApi.deleteReview(id)
      else if (section === 'messages') await adminApi.deleteContactMessage(id)
      toast.success('Kayıt silindi.')
      loadData()
    } catch (err) {
      handleApiError(err)
    }
  }

  const handleReservationAction = async (id, action) => {
    try {
      if (action === 'approve') await reservationsApi.approveReservation(id)
      else if (action === 'reject') await reservationsApi.rejectReservation(id, 'Yönetici tarafından iptal edildi')
      else if (action === 'deliver') await reservationsApi.deliverReservation(id)
      toast.success('Rezervasyon durumu güncellendi.')
      loadData()
    } catch (err) {
      handleApiError(err)
    }
  }

  const handleUserToggle = async (u) => {
    try {
      await adminApi.updateUser(u.id, { is_active: !u.is_active })
      toast.success(u.is_active ? 'Kullanıcı pasife alındı.' : 'Kullanıcı aktifleştirildi.')
      loadData()
    } catch (err) {
      handleApiError(err)
    }
  }

  const canCreate = ['vehicles', 'categories', 'branches', 'extras', 'coupons'].includes(section)
  const activeCampaigns = section === 'coupons' ? mergeCampaignsWithCoupons(items) : []

  return (
    <div className="space-y-6">
      <Seo title={TITLES[section] || 'Yönetim'} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text">{TITLES[section]}</h1>
          <p className="text-sm text-muted">Toplam {items.length} kayıt listeleniyor.</p>
        </div>

        {canCreate && (
          <Button size="sm" onClick={() => setShowCreate((v) => !v)} className="gap-1.5">
            <Plus className="h-4 w-4" /> {showCreate ? 'Formu Kapat' : 'Yeni Ekle'}
          </Button>
        )}
      </div>

      {/* Yeni Kayıt Formu */}
      {showCreate && (
        <form onSubmit={handleCreate} className="space-y-4 rounded-xl border border-border bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-text">Yeni Kayıt Oluştur</h2>

          {section === 'vehicles' && (
            <>
              <div className="grid gap-3 sm:grid-cols-4">
                <Input label="Marka" required value={form.brand || ''} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
                <Input label="Model" required value={form.model || ''} onChange={(e) => setForm({ ...form, model: e.target.value })} />
                <Input label="Plaka" required placeholder="34 ABC 123" value={form.plate || ''} onChange={(e) => setForm({ ...form, plate: e.target.value })} />
                <Input label="Yıl" type="number" required value={form.year || 2024} onChange={(e) => setForm({ ...form, year: e.target.value })} />
              </div>
              <div className="grid gap-3 sm:grid-cols-5">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text">Kategori</label>
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="w-full rounded-md border border-border px-3 py-2 text-sm">
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text">Şube</label>
                  <select value={form.branch_id} onChange={(e) => setForm({ ...form, branch_id: e.target.value })} className="w-full rounded-md border border-border px-3 py-2 text-sm">
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <Input label="Günlük (₺)" type="number" required value={form.daily_price || ''} onChange={(e) => setForm({ ...form, daily_price: e.target.value })} />
                <Input label="Haftalık (₺)" type="number" required value={form.weekly_price || ''} onChange={(e) => setForm({ ...form, weekly_price: e.target.value })} />
                <Input label="Aylık (₺)" type="number" required value={form.monthly_price || ''} onChange={(e) => setForm({ ...form, monthly_price: e.target.value })} />
              </div>
            </>
          )}

          {section === 'categories' && (
            <div className="grid gap-3 sm:grid-cols-4">
              <Input label="Kategori Adı" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Açıklama" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <Input label="Min. Yaş" type="number" required value={form.min_age || 18} onChange={(e) => setForm({ ...form, min_age: e.target.value })} />
              <Input label="Min. Ehliyet Yılı" type="number" required value={form.min_license_years || 0} onChange={(e) => setForm({ ...form, min_license_years: e.target.value })} />
            </div>
          )}

          {section === 'branches' && (
            <div className="grid gap-3 sm:grid-cols-4">
              <Input label="Şube Adı" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Şehir" required value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <Input label="Adres" required value={form.address || ''} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              <Input label="Telefon" value={form.phone || ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
          )}

          {section === 'extras' && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Input label="Hizmet Adı" required value={form.name || ''} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input label="Açıklama" value={form.description || ''} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <Input label="Günlük Ücret (₺)" type="number" required value={form.price_per_day || ''} onChange={(e) => setForm({ ...form, price_per_day: e.target.value })} />
            </div>
          )}

          {section === 'coupons' && (
            <div className="grid gap-3 sm:grid-cols-3">
              <Input label="Kupon Kodu" required placeholder="YAZ20" value={form.code || ''} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              <div>
                <label className="mb-1 block text-xs font-semibold text-text">İndirim Tipi</label>
                <select value={form.discount_type || 'percent'} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="w-full rounded-md border border-border px-3 py-2 text-sm">
                  <option value="percent">Yüzde (%)</option>
                  <option value="fixed">Sabit Tutar (₺)</option>
                </select>
              </div>
              <Input label="İndirim Değeri" type="number" required value={form.value || ''} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </div>
          )}

          <Button type="submit" size="sm">Kaydet</Button>
        </form>
      )}

      {/* Vitrin Kampanyaları Önizlemesi (Sadece Kampanya & Kupon Yönetimi sekmesinde görünür) */}
      {section === 'coupons' && (
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Percent className="h-5 w-5 text-primary" />
            <div>
              <h2 className="text-base font-bold text-text">Yayındaki Vitrin Kampanyaları ({activeCampaigns.length})</h2>
              <p className="text-xs text-muted">Müşterilerin Kampanyalar sayfasında gördüğü aktif kampanya afişleri ve kupon kodları.</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {activeCampaigns.map((camp) => (
              <div key={camp.id} className="overflow-hidden rounded-xl border border-border bg-slate-50">
                <div className={`bg-gradient-to-r ${camp.gradient} p-4 text-white`}>
                  <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    {camp.badge}
                  </span>
                  <p className="mt-2 text-base font-extrabold leading-snug">{camp.footerTitle}</p>
                  <p className="mt-1 text-xl font-black">{camp.highlight}</p>
                </div>
                <div className="p-4">
                  <p className="text-xs leading-relaxed text-muted">{camp.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                    <span className="inline-flex items-center gap-1 rounded border border-dashed border-primary/50 bg-primary/5 px-2.5 py-1 text-xs font-bold text-primary">
                      <Tag className="h-3 w-3" /> {camp.code}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Yayında
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Liste Görünümü */}
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        {section === 'coupons' && (
          <h2 className="mb-4 text-base font-bold text-text">Veritabanı Kupon Kodları ({items.length})</h2>
        )}

        {loading ? (
          <p className="text-sm text-muted">Yükleniyor...</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted">Bu bölümde henüz kayıt bulunmuyor.</p>
        ) : (
          <div className="divide-y divide-border">
            {items.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
                <div className="text-sm">
                  {section === 'vehicles' && (
                    <>
                      <p className="font-bold text-text">{item.brand} {item.model} ({item.year}) — <span className="text-primary">{item.plate}</span></p>
                      <p className="text-xs text-muted">
                        {item.category?.name} · {item.branch?.name} · Günlük: {formatPrice(item.daily_price)} · Onay: {APPROVAL_STATUS_LABELS[item.approval_status] || item.approval_status}
                      </p>
                    </>
                  )}
                  {section === 'categories' && (
                    <>
                      <p className="font-bold text-text">{item.name}</p>
                      <p className="text-xs text-muted">Min. Yaş: {item.min_age} · Min. Ehliyet: {item.min_license_years} yıl · {item.description}</p>
                    </>
                  )}
                  {section === 'branches' && (
                    <>
                      <p className="font-bold text-text">{item.name} ({item.city})</p>
                      <p className="text-xs text-muted">{item.address} {item.phone ? `· ${item.phone}` : ''}</p>
                    </>
                  )}
                  {section === 'extras' && (
                    <>
                      <p className="font-bold text-text">{item.name} — <span className="text-primary">{formatPrice(item.price_per_day)}/gün</span></p>
                      <p className="text-xs text-muted">{item.description}</p>
                    </>
                  )}
                  {section === 'coupons' && (
                    <>
                      <p className="font-bold text-text">{item.code} — {item.discount_type === 'percent' ? `%${item.value}` : formatPrice(item.value)}</p>
                      <p className="text-xs text-muted">Durum: {item.is_active ? 'Aktif' : 'Pasif'} · Kullanım: {item.used_count ?? 0}</p>
                    </>
                  )}
                  {section === 'reservations' && (
                    <>
                      <p className="font-bold text-text">
                        #{item.id} · {item.vehicle ? `${item.vehicle.brand} ${item.vehicle.model}` : 'Araç'} ({item.user?.email || item.customer_email || '-'})
                      </p>
                      <p className="text-xs text-muted">
                        {item.start_date} &rarr; {item.end_date} · Tutar: <strong className="text-primary">{formatPrice(item.total_price || 0)}</strong>
                      </p>
                    </>
                  )}
                  {section === 'users' && (
                    <>
                      <p className="font-bold text-text">{item.email} {item.first_name ? `(${item.first_name} ${item.last_name})` : ''}</p>
                      <p className="text-xs text-muted">
                        Rol: <strong>{ROLE_LABELS[item.role] || item.role}</strong> · Durum: {item.is_active ? 'Aktif' : 'Pasif'}
                        {item.company_profile ? ` · Firma: ${item.company_profile.company_name}` : ''}
                      </p>
                    </>
                  )}
                  {section === 'reviews' && (
                    <>
                      <p className="font-bold text-text">Puan: {item.rating}/5 · {item.user?.email || 'Kullanıcı'}</p>
                      <p className="text-xs text-muted">{item.comment}</p>
                    </>
                  )}
                  {section === 'messages' && (
                    <>
                      <p className="font-bold text-text">{item.subject || 'İletişim Mesajı'} — {item.name} ({item.email})</p>
                      <p className="text-xs text-muted">{item.message}</p>
                    </>
                  )}
                </div>

                {/* Sağ Aksiyon Butonları */}
                <div className="flex items-center gap-2">
                  {section === 'reservations' && (
                    <>
                      <Badge tone={RESERVATION_STATUS_TONES[item.status] || 'neutral'}>
                        {RESERVATION_STATUS_LABELS[item.status] || item.status}
                      </Badge>
                      {item.status === 'pending' && (
                        <>
                          <Button size="sm" onClick={() => handleReservationAction(item.id, 'approve')} className="gap-1 bg-emerald-600 hover:bg-emerald-700">
                            <Check className="h-3.5 w-3.5" /> Onayla
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleReservationAction(item.id, 'reject')} className="gap-1 text-danger">
                            <X className="h-3.5 w-3.5" /> Reddet
                          </Button>
                        </>
                      )}
                      {item.status === 'approved' && (
                        <Button size="sm" variant="outline" onClick={() => handleReservationAction(item.id, 'deliver')}>
                          Teslim Et
                        </Button>
                      )}
                    </>
                  )}

                  {section === 'users' && item.role !== 'admin' && (
                    <Button size="sm" variant="outline" onClick={() => handleUserToggle(item)}>
                      {item.is_active ? 'Pasife Al' : 'Aktifleştir'}
                    </Button>
                  )}

                  {['vehicles', 'categories', 'branches', 'extras', 'coupons', 'reviews', 'messages'].includes(section) && (
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      title="Sil"
                      className="rounded-md p-2 text-muted transition hover:bg-rose-50 hover:text-danger"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}