import { useEffect, useRef, useState } from 'react'
import { Building2, CarFront, CheckCircle2, Clock, ImagePlus, PlusCircle, Trash2, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import * as vehiclesApi from '../../api/vehicles'
import { Button, Input, Seo } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { APPROVAL_STATUS_LABELS } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'
import { vehiclePhoto } from '../../utils/vehiclePhotos'

export default function CompanyDashboard() {
  const { user, reloadUser } = useAuth()
  const company = user?.company_profile
  const isApproved = company?.approval_status === 'approved'

  const [categories, setCategories] = useState([])
  const [branches, setBranches] = useState([])
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const fileInputRef = useRef(null)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)

  const [form, setForm] = useState({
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
    category_id: '',
    branch_id: '',
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [cats, brs, props] = await Promise.all([
        vehiclesApi.listCategories(),
        vehiclesApi.listBranches(),
        vehiclesApi.listMyProposals(),
      ])
      setCategories(cats || [])
      setBranches(brs || [])
      setProposals(props || [])
      if (cats?.length && !form.category_id) {
        setForm((f) => ({ ...f, category_id: String(cats[0].id) }))
      }
      if (brs?.length && !form.branch_id) {
        setForm((f) => ({ ...f, branch_id: String(brs[0].id) }))
      }
    } catch (err) {
      handleApiError(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    reloadUser?.()
    fetchData()
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview)
    }
  }, [imagePreview])

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Lütfen geçerli bir görsel dosyası seçin (JPG, PNG, WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Görsel boyutu en fazla 5 MB olabilir.')
      return
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setImageFile(null)
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await vehiclesApi.proposeVehicle({
        ...form,
        year: Number(form.year),
        seats: Number(form.seats),
        mileage: Number(form.mileage),
        category_id: Number(form.category_id),
        branch_id: Number(form.branch_id),
        ...(imageFile ? { image: imageFile } : {}),
      })
      toast.success('Araç teklifiniz yönetici onayına gönderildi!')
      setForm((f) => ({ ...f, brand: '', model: '', plate: '', daily_price: '', weekly_price: '', monthly_price: '' }))
      clearImage()
      fetchData()
    } catch (err) {
      handleApiError(err)
    } finally {
      setSubmitting(false)
    }
  }

  const renderStatusBadge = (status) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> {APPROVAL_STATUS_LABELS.approved}
        </span>
      )
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
          <XCircle className="h-3.5 w-3.5" /> {APPROVAL_STATUS_LABELS.rejected}
        </span>
      )
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
        <Clock className="h-3.5 w-3.5" /> {APPROVAL_STATUS_LABELS.pending}
      </span>
    )
  }

  return (
    <div className="mx-auto max-w-site px-4 py-8 sm:px-6">
      <Seo title="Firma Sahibi Paneli" />

      {/* Firma Bilgi Kartı */}
      <div className="mb-8 rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-text">{company?.company_name || 'Firma Paneli'}</h1>
              <p className="text-sm text-muted">
                Yetkili: {user?.email} {company?.city ? `· ${company.city}` : ''} {company?.tax_number ? `· Vergi No: ${company.tax_number}` : ''}
              </p>
            </div>
          </div>
          <div>{renderStatusBadge(company?.approval_status || 'pending')}</div>
        </div>

        {!isApproved && (
          <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
            Firma başvurunuz şu anda <strong>Yönetici Onayı</strong> bekliyor. Yönetici firma hesabınızı onayladığında sisteme araç teklif edebilirsiniz.
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sol: Yeni Araç Teklif Formu */}
        <div className="lg:col-span-5">
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-text">Sisteme Araç Teklif Et</h2>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Araç Görseli Yükleme Alanı */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-text">Araç Görseli</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={!isApproved}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative overflow-hidden rounded-lg border border-border bg-slate-50 p-2">
                    <img
                      src={imagePreview}
                      alt="Seçilen araç önizlemesi"
                      className="h-36 w-full rounded object-contain bg-white"
                    />
                    <div className="mt-2 flex items-center justify-between px-1">
                      <span className="truncate text-xs text-muted">{imageFile?.name}</span>
                      <button
                        type="button"
                        onClick={clearImage}
                        disabled={!isApproved}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Kaldır
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={!isApproved}
                    className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-border bg-slate-50/60 px-4 py-5 text-center transition hover:border-primary/50 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ImagePlus className="h-6 w-6 text-primary" />
                    <span className="text-xs font-semibold text-text">Araç fotoğrafı yüklemek için tıklayın</span>
                    <span className="text-[11px] text-muted">PNG, JPG veya WebP (Maks. 5 MB)</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="Marka" required placeholder="Örn. Renault" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} disabled={!isApproved} />
                <Input label="Model" required placeholder="Örn. Megane" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} disabled={!isApproved} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="Plaka" required placeholder="42 ABC 123" value={form.plate} onChange={(e) => setForm({ ...form, plate: e.target.value })} disabled={!isApproved} />
                <Input label="Model Yılı" type="number" required value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} disabled={!isApproved} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-text">Kategori</label>
                  <select
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    disabled={!isApproved}
                    className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-text">Teslim Şubesi</label>
                  <select
                    value={form.branch_id}
                    onChange={(e) => setForm({ ...form, branch_id: e.target.value })}
                    disabled={!isApproved}
                    className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  >
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name} ({b.city})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-text">Vites</label>
                  <select
                    value={form.transmission}
                    onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                    disabled={!isApproved}
                    className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  >
                    <option value="automatic">Otomatik</option>
                    <option value="manual">Manuel</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-text">Yakıt</label>
                  <select
                    value={form.fuel}
                    onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                    disabled={!isApproved}
                    className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  >
                    <option value="petrol">Benzin</option>
                    <option value="diesel">Dizel</option>
                    <option value="hybrid">Hibrit</option>
                    <option value="electric">Elektrik</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-text">Kasa</label>
                  <select
                    value={form.body_type}
                    onChange={(e) => setForm({ ...form, body_type: e.target.value })}
                    disabled={!isApproved}
                    className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm"
                  >
                    <option value="sedan">Sedan</option>
                    <option value="hatchback">Hatchback</option>
                    <option value="suv">SUV</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <Input label="Günlük (₺)" type="number" required value={form.daily_price} onChange={(e) => setForm({ ...form, daily_price: e.target.value })} disabled={!isApproved} />
                <Input label="Haftalık (₺)" type="number" required value={form.weekly_price} onChange={(e) => setForm({ ...form, weekly_price: e.target.value })} disabled={!isApproved} />
                <Input label="Aylık (₺)" type="number" required value={form.monthly_price} onChange={(e) => setForm({ ...form, monthly_price: e.target.value })} disabled={!isApproved} />
              </div>

              <Button type="submit" fullWidth loading={submitting} disabled={!isApproved}>
                Araç Teklifini Gönder
              </Button>
            </form>
          </div>
        </div>

        {/* Sağ: Gönderilen Araç Teklifleri Listesi */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <CarFront className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-text">Teklif Ettiğim Araçlar ({proposals.length})</h2>
            </div>

            {loading ? (
              <p className="text-sm text-muted">Yükleniyor...</p>
            ) : proposals.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted">
                Henüz sisteme teklif ettiğiniz bir araç bulunmuyor.
              </div>
            ) : (
              <div className="space-y-3">
                {proposals.map((car) => (
                  <div key={car.id} className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border p-4">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={vehiclePhoto(car)}
                        alt={`${car.brand} ${car.model}`}
                        className="h-16 w-24 shrink-0 rounded-md border border-border bg-slate-50 object-contain p-1"
                      />
                      <div>
                        <p className="font-bold text-text">{car.brand} {car.model} ({car.year})</p>
                        <p className="text-xs text-muted">
                          Plaka: <span className="font-semibold text-text">{car.plate}</span> · {car.category?.name} · {car.branch?.name}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-primary">
                          Günlük: ₺{car.daily_price} · Haftalık: ₺{car.weekly_price} · Aylık: ₺{car.monthly_price}
                        </p>
                      </div>
                    </div>
                    <div>{renderStatusBadge(car.approval_status)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}