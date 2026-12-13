import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Lock, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import AuthShell from '../../components/auth/AuthShell'
import { Button, Input, Seo } from '../../components/ui'
import { useAuth } from '../../hooks/useAuth'
import { loginSchema } from '../../schemas/auth'
import { ROLES, ROUTES } from '../../utils/constants'
import { handleApiError, parseApiError } from '../../utils/errors'
import { fullName } from '../../utils/format'

function getDefaultRouteForRole() {
  return ROUTES.VEHICLES || '/'
}

function isPathAllowedForRole(pathname, role) {
  if (!pathname || pathname === ROUTES.LOGIN || pathname === ROUTES.REGISTER) return false
  if (pathname.startsWith('/yonetim')) {
    return role === ROLES.ADMIN || role === ROLES.STAFF
  }
  if (pathname.startsWith('/firma')) {
    return role === ROLES.COMPANY_OWNER
  }
  if (pathname.startsWith('/rezervasyonlarim')) {
    return role === ROLES.CUSTOMER
  }
  return true
}

export default function Login() {
  const { login } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const onSubmit = async (values) => {
    setFormError('')
    try {
      const user = await login(values.email.trim(), values.password)
      toast.success(`Hoş geldiniz, ${fullName(user)}`)

      const from = location.state?.from
      const fromPath = typeof from === 'string' ? from : from?.pathname
      const target = isPathAllowedForRole(fromPath, user?.role)
        ? (typeof from === 'string' ? from : `${from.pathname}${from.search || ''}`)
        : getDefaultRouteForRole()

      navigate(target, { replace: true })
    } catch (error) {
      const parsed = parseApiError(error)
      // Yanlış parola ve olmayan hesap için backend aynı mesajı verir; form üstünde göster
      if (parsed.status === 401 || parsed.status === 429) setFormError(parsed.message)
      else handleApiError(error, { setError, fields: ['email', 'password'] })
    }
  }

  return (
    <AuthShell
      title="Giriş yap"
      subtitle="Rezervasyonlarını yönetmek için hesabına giriş yap."
      footer={<>Hesabın yok mu? <Link to={ROUTES.REGISTER} className="font-semibold text-primary hover:underline">Kayıt ol</Link></>}
    >
      <Seo title="Giriş Yap" />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && (
          <div role="alert" className="rounded-sm border border-danger/25 bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
            {formError}
          </div>
        )}
        <Input label="E-posta" type="email" autoComplete="email" icon={Mail} placeholder="ornek@mail.com" required {...register('email')} error={errors.email?.message} />
        <Input label="Parola" type="password" autoComplete="current-password" icon={Lock} required {...register('password')} error={errors.password?.message} />
        <Button type="submit" size="lg" fullWidth loading={isSubmitting}>Giriş Yap</Button>
      </form>
      <p className="mt-6 rounded-sm bg-surface-alt px-4 py-3 text-xs text-muted">
        Demo hesabı: <span className="font-mono font-semibold">customer@example.com</span> / <span className="font-mono font-semibold">Customer12345!</span>
      </p>
    </AuthShell>
  )
}