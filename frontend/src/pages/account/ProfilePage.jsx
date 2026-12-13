import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react'
import toast from 'react-hot-toast'
import * as authApi from '../../api/auth'
import { Button, Input, Seo } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { ROLES, ROLE_LABELS, ROUTES } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'

const FIELDS = ['first_name', 'last_name', 'phone', 'birth_date', 'license_date']

const APPROVAL_BADGES = {
  approved: {
    label: 'Onaylı Firma',
    className: 'bg-emerald-50 text-emerald-700',
    icon: CheckCircle2,
  },
  pending: {
    label: 'Firma Onayı Bekleniyor',
    className: 'bg-amber-50 text-amber-800',
    icon: Clock,
  },
  rejected: {
    label: 'Firma Başvurusu Reddedildi',
    className: 'bg-rose-50 text-rose-700',
    icon: XCircle,
  },
}

export default function ProfilePage() {
  const { user, setUser, reloadUser } = useAuth()
  const isCustomer = user?.role === ROLES.CUSTOMER
  const isCompanyOwner = user?.role === ROLES.COMPANY_OWNER
  const isAdminOrStaff = user?.role === ROLES.ADMIN || user?.role === ROLES.STAFF

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    birth_date: user?.birth_date || '',
    license_date: user?.license_date || '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    reloadUser?.().then((me) => {
      if (me) {
        setForm({
          first_name: me.first_name || '',
          last_name: me.last_name || '',
          phone: me.phone || '',
          birth_date: me.birth_date || '',
          license_date: me.license_date || '',
        })
      }
    })
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSaving(true)
    try {
      const payload = {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        phone: form.phone.trim(),
        ...(isCustomer
          ? {
              birth_date: form.birth_date || null,
              license_date: form.license_date || null,
            }
          : {}),
      }

      const updated = await authApi.updateMe(payload)
      setUser(updated)
      toast.success(
        isCustomer
          ? 'Profil bilgileriniz güncellendi! Artık araç rezervasyonu yapabilirsiniz.'
          : 'Profil bilgileriniz başarıyla güncellendi.'
      )
    } catch (err) {
      handleApiError(err, {
        setError: (field, errObj) =>
          setErrors((prev) => ({ ...prev, [field]: errObj?.message || 'Geçersiz değer' })),
        fields: FIELDS,
      })
    } finally {
      setSaving(false)
    }
  }

  const isProfileReady = Boolean(user?.birth_date && user?.license_date)
  const company = user?.company_profile
  const approvalInfo = company?.approval_status ? APPROVAL_BADGES[company.approval_status] : null
  const ApprovalIcon = approvalInfo?.icon

  const joinedDate = user?.date_joined
    ? new Date(user.date_joined).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '—'

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <Seo title="Profilim" />

      {/* 1. Üst Özet Kartı */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            {isCompanyOwner ? <Building2 className="h-6 w-6" /> : <User className="h-6 w-6" />}
          </div>
          <div>
            <h1 className="text-xl font-bold text-text">
              {user?.first_name ? `${user.first_name} ${user.last_name}` : user?.email}
            </h1>
            <p className="text-sm text-muted">
              {user?.email} · {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </div>

        {/* Sağ Rozetler */}
        <div className="flex flex-wrap items-center gap-2.5">
          {isCustomer &&
            (isProfileReady ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Kiralama İçin Hazır
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Rezervasyon için Doğum &amp; Ehliyet Tarihi Gerekli
              </span>
            ))}

          {isCompanyOwner && approvalInfo && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${approvalInfo.className}`}
            >
              {ApprovalIcon && <ApprovalIcon className="h-4 w-4" />}
              {approvalInfo.label}
            </span>
          )}

          {isAdminOrStaff && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
              <ShieldCheck className="h-4 w-4" />
              {user?.role === ROLES.ADMIN ? 'Tam Sistem Yetkisi' : 'Operasyon Yetkisi'}
            </span>
          )}
        </div>
      </div>

      {/* 2. Kişisel Bilgiler Formu */}
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-lg font-bold text-text">
          {isCustomer ? 'Kişisel ve Sürücü Bilgileri' : 'Kişisel Bilgiler'}
        </h2>
        <p className="mb-6 text-sm text-muted">
          {isCustomer
            ? 'Araç kategorilerinin yaş ve ehliyet süresi şartlarını doğrulamak için bilgilerinizi tamamlayın.'
            : 'Hesap ve iletişim bilgilerinizi bu alandan güncelleyebilirsiniz.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Ad"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              error={errors.first_name}
            />
            <Input
              label="Soyad"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              error={errors.last_name}
            />
          </div>

          <Input
            label="Telefon"
            type="tel"
            icon={Phone}
            placeholder="05xx xxx xx xx"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            error={errors.phone}
          />

          {isCustomer && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-semibold text-text">
                  Doğum Tarihi <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  value={form.birth_date}
                  onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                  className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted">En az 18 yaşında olmalısınız.</p>
                {errors.birth_date && <p className="mt-1 text-xs font-medium text-danger">{errors.birth_date}</p>}
              </div>

              <div>
                <label className="mb-1 block text-sm font-semibold text-text">
                  Ehliyet Alım Tarihi <span className="text-danger">*</span>
                </label>
                <input
                  type="date"
                  value={form.license_date}
                  onChange={(e) => setForm({ ...form, license_date: e.target.value })}
                  className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
                />
                <p className="mt-1 text-xs text-muted">Kategori ehliyet yılı kuralı için kullanılır.</p>
                {errors.license_date && <p className="mt-1 text-xs font-medium text-danger">{errors.license_date}</p>}
              </div>
            </div>
          )}

          <div className="pt-2">
            <Button type="submit" size="lg" loading={saving}>
              Bilgileri Kaydet
            </Button>
          </div>
        </form>
      </div>

      {/* 3. Firma Sahibi İçin Kurumsal Firma Kartı */}
      {isCompanyOwner && company && (
        <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-text">Firma Bilgileri</h2>
              <p className="text-sm text-muted">Kayıt sırasında tanımlanan kurumsal şirket bilgileriniz.</p>
            </div>
            <Link
              to={ROUTES.COMPANY || '/firma'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3.5 py-2 text-xs font-bold text-primary transition hover:bg-primary/15"
            >
              Firma Panelini Aç
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 rounded-lg border border-border/70 bg-slate-50/70 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted">Firma Adı</p>
              <p className="mt-0.5 text-sm font-bold text-text">{company.company_name || '—'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">Vergi Numarası</p>
              <p className="mt-0.5 text-sm font-semibold text-text">{company.tax_number || 'Belirtilmedi'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">Firma Telefonu</p>
              <p className="mt-0.5 text-sm font-semibold text-text">{company.company_phone || 'Belirtilmedi'}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-muted">Şehir</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-text">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                {company.city || 'Belirtilmedi'}
              </p>
            </div>
            {company.address && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted">Firma Adresi</p>
                <p className="mt-0.5 text-sm text-text">{company.address}</p>
              </div>
            )}
            {company.description && (
              <div className="sm:col-span-2">
                <p className="text-xs font-medium text-muted">Firma Açıklaması</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{company.description}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Hesap Özeti & Güvenlik Kartı (Tüm Roller) */}
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-text">Hesap &amp; Erişim Özeti</h2>
            <p className="text-sm text-muted">Hesap türünüz, üyelik tarihiniz ve yönetim paneli kısayolunuz.</p>
          </div>

          {isAdminOrStaff && (
            <Link
              to={user?.role === ROLES.ADMIN ? ROUTES.ADMIN_APPROVALS || '/yonetim' : ROUTES.STAFF || '/yonetim/rezervasyonlar'}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Yönetim Paneline Git
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-border/70 bg-slate-50/60 p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Mail className="h-3.5 w-3.5 text-primary" />
              E-posta Adresi
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-text">{user?.email}</p>
          </div>

          <div className="rounded-lg border border-border/70 bg-slate-50/60 p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              Hesap Rolü &amp; Durum
            </div>
            <p className="mt-1 text-sm font-semibold text-text">
              {ROLE_LABELS[user?.role] || user?.role} ·{' '}
              <span className="text-emerald-600">{user?.is_active !== false ? 'Aktif' : 'Pasif'}</span>
            </p>
          </div>

          <div className="rounded-lg border border-border/70 bg-slate-50/60 p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <Calendar className="h-3.5 w-3.5 text-primary" />
              Kayıt Tarihi
            </div>
            <p className="mt-1 text-sm font-semibold text-text">{joinedDate}</p>
          </div>
        </div>
      </div>
    </div>
  )
}