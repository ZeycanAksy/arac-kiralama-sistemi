import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, CheckCircle2, Lock, Mail, UserCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import * as authApi from '../../api/auth'
import AuthShell from '../../components/auth/AuthShell'
import { Button, Input, Seo } from '../../components/ui'
import PasswordStrength from '../../components/ui/PasswordStrength'
import { useAuth } from '../../hooks/useAuth'
import { ROUTES } from '../../utils/constants'
import { handleApiError } from '../../utils/errors'

const FIELDS = [
  'email',
  'password',
  'role',
  'first_name',
  'last_name',
  'phone',
  'company_name',
  'tax_number',
  'company_phone',
  'city',
  'address',
  'description',
]

export default function Register() {
  const { register: registerUser } = useAuth()
  const [role, setRole] = useState('customer')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [matchedUser, setMatchedUser] = useState(null)

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')

  // Firma Sahibi geniş alanları
  const [companyName, setCompanyName] = useState('')
  const [taxNumber, setTaxNumber] = useState('')
  const [companyPhone, setCompanyPhone] = useState('')
  const [city, setCity] = useState('')
  const [address, setAddress] = useState('')
  const [description, setDescription] = useState('')

  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // E-posta yazıldığında veritabanında mevcut kullanıcı varsa bilgilerini eşleştir
  const handleEmailBlur = async () => {
    const trimmed = email.trim()
    if (!trimmed || !trimmed.includes('@')) {
      setMatchedUser(null)
      return
    }
    try {
      const res = await authApi.checkEmail(trimmed)
      if (res?.exists) {
        setMatchedUser(res)
        if (res.first_name && !firstName) setFirstName(res.first_name)
        if (res.last_name && !lastName) setLastName(res.last_name)
        if (res.phone && !phone) setPhone(res.phone)
        if (res.company_name && !companyName) setCompanyName(res.company_name)
        if (res.tax_number && !taxNumber) setTaxNumber(res.tax_number)
        if (res.company_phone && !companyPhone) setCompanyPhone(res.company_phone)
        if (res.city && !city) setCity(res.city)
        if (res.address && !address) setAddress(res.address)
        if (res.description && !description) setDescription(res.description)
      } else {
        setMatchedUser(null)
      }
    } catch {
      setMatchedUser(null)
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    const nextErrors = {}
    if (!email.trim()) nextErrors.email = 'E-posta zorunludur.'
    if (!password) nextErrors.password = 'Parola zorunludur.'
    if (role === 'company_owner' && !companyName.trim()) {
      nextErrors.company_name = 'Firma sahibi kaydı için firma adı zorunludur.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setIsSubmitting(true)
    try {
      await registerUser({
        email: email.trim(),
        password,
        role,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        ...(role === 'company_owner'
          ? {
              company_name: companyName.trim(),
              tax_number: taxNumber.trim(),
              company_phone: companyPhone.trim(),
              city: city.trim(),
              address: address.trim(),
              description: description.trim(),
            }
          : {}),
      })

      if (role === 'company_owner') {
        toast.success(
          matchedUser
            ? 'Mevcut hesabınız firma profiliyle birleştirildi ve yönetici onayına gönderildi!'
            : 'Firma sahibi başvurunuz alındı! Yönetici onayından sonra araç teklif edebilirsiniz.',
        )
      } else {
        toast.success(
          matchedUser ? 'Mevcut hesabınızla eşleştirildi, hoş geldiniz!' : 'Hesabınız oluşturuldu, hoş geldiniz!',
        )
      }
    } catch (error) {
      handleApiError(error, {
        setError: (field, errObj) =>
          setErrors((prev) => ({ ...prev, [field]: errObj?.message || 'Geçersiz değer' })),
        fields: FIELDS,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      wide={role === 'company_owner'}
      title="Hesap oluştur"
      subtitle="E-posta, parola ve rolünüzü seçerek hızlıca kaydolun."
      footer={
        <>
          Zaten hesabın var mı?{' '}
          <Link to={ROUTES.LOGIN} className="font-semibold text-primary hover:underline">
            Giriş yap
          </Link>
        </>
      }
    >
      <Seo title="Kayıt Ol" />
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          icon={Mail}
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={handleEmailBlur}
          error={errors.email}
        />

        {matchedUser && (
          <div className="flex items-start gap-2.5 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Bu e-posta sistemde kayıtlı kullanıcı ile eşleşti.</p>
              <p className="mt-0.5 text-emerald-800">
                Mevcut parolanızı girerek bilgilerinizi tek hesapta birleştirebilirsiniz
                {matchedUser.first_name ? ` (${matchedUser.first_name} ${matchedUser.last_name})` : ''}.
              </p>
            </div>
          </div>
        )}

        <div>
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            icon={Lock}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          {!matchedUser && <PasswordStrength password={password} />}
        </div>

        {/* Rol Seçimi */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-text">
            Rol <span className="text-danger">*</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition ${
                role === 'customer'
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                  : 'border-border bg-white text-text hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className={`h-4 w-4 ${role === 'customer' ? 'text-primary' : 'text-muted'}`} />
              Müşteri
            </button>

            <button
              type="button"
              onClick={() => setRole('company_owner')}
              className={`flex items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-sm font-semibold transition ${
                role === 'company_owner'
                  ? 'border-primary bg-primary/5 text-primary ring-1 ring-primary'
                  : 'border-border bg-white text-text hover:bg-slate-50'
              }`}
            >
              <Building2 className={`h-4 w-4 ${role === 'company_owner' ? 'text-primary' : 'text-muted'}`} />
              Firma Sahibi
            </button>
          </div>
        </div>

        {/* Firma Sahibi seçildiğinde açılan geniş firma ve yetkili bilgileri */}
        {role === 'company_owner' && (
          <div className="space-y-4 rounded-md border border-border bg-slate-50/70 p-4">
            <div className="border-b border-border pb-2">
              <h3 className="text-sm font-bold text-text">Firma ve Yetkili Bilgileri</h3>
              <p className="text-xs text-muted">
                Firma başvurunuz yönetici onayına düşer; onaylandıktan sonra sisteme araç teklif edebilirsiniz.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Yetkili Adı"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                error={errors.first_name}
              />
              <Input
                label="Yetkili Soyadı"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                error={errors.last_name}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Firma Adı"
                required
                placeholder="Örn. Anadolu Filo A.Ş."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                error={errors.company_name}
              />
              <Input
                label="Vergi Numarası"
                placeholder="10 haneli vergi no"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                error={errors.tax_number}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Firma Telefonu"
                type="tel"
                placeholder="05xx xxx xx xx"
                value={companyPhone}
                onChange={(e) => setCompanyPhone(e.target.value)}
                error={errors.company_phone}
              />
              <Input
                label="Şehir"
                placeholder="Örn. Konya, Ankara, İstanbul"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                error={errors.city}
              />
            </div>

            <Input
              label="Firma Adresi"
              placeholder="Açık şirket adresi"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              error={errors.address}
            />

            <div>
              <label className="mb-1 block text-sm font-medium text-text">Firma Hakkında / Filo Notu</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Kiralama yapmak istediğiniz araç segmenti ve kısa bilgi..."
                className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm text-text focus:border-primary focus:outline-none"
              />
            </div>
          </div>
        )}

        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>
          {role === 'company_owner' ? 'Firma Başvurusu Yap & Kaydol' : 'Hızlı Kayıt Ol'}
        </Button>
      </form>
    </AuthShell>
  )
}