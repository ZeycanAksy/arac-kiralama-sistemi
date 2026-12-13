import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { addYears, format, subYears } from 'date-fns'
import { describe, expect, it, vi } from 'vitest'
import { guestAuth, renderWithProviders } from '../../test/renderWithProviders'
import { passwordScore } from '../../schemas/auth'
import Login from './Login'
import Register from './Register'

const apiError = (status, data) => ({ isAxiosError: true, response: { status, data } })

describe('Login', () => {
  const setup = (login) => {
    const user = userEvent.setup()
    renderWithProviders(<Login />, { auth: { ...guestAuth, login } })
    return user
  }

  it('boş formda alan hatalarını gösterir ve giriş denemez', async () => {
    const login = vi.fn()
    const user = setup(login)
    await user.click(screen.getByRole('button', { name: 'Giriş Yap' }))
    expect(await screen.findByText('E-posta adresini girin')).toBeInTheDocument()
    expect(screen.getByText('Parolanızı girin')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('geçersiz e-postayı istemcide reddeder', async () => {
    const user = setup(vi.fn())
    await user.type(screen.getByLabelText(/E-posta/), 'bozuk')
    await user.type(screen.getByLabelText(/^Parola/, { selector: 'input' }), 'x')
    await user.click(screen.getByRole('button', { name: 'Giriş Yap' }))
    expect(await screen.findByText('Geçerli bir e-posta adresi girin')).toBeInTheDocument()
  })

  it('başarılı girişte e-postayı kırpıp login çağırır', async () => {
    const login = vi.fn().mockResolvedValue({ first_name: 'Cem', last_name: 'M', email: 'cem@x.com' })
    const user = setup(login)
    await user.type(screen.getByLabelText(/E-posta/), '  cem@x.com ')
    await user.type(screen.getByLabelText(/^Parola/, { selector: 'input' }), 'Gizli-1234')
    await user.click(screen.getByRole('button', { name: 'Giriş Yap' }))
    await waitFor(() => expect(login).toHaveBeenCalledWith('cem@x.com', 'Gizli-1234'))
  })

  it('yanlış parolada sunucu mesajını form üstünde gösterir', async () => {
    const login = vi.fn().mockRejectedValue(apiError(401, { detail: 'E-posta veya parola hatalı.', code: 'no_active_account', errors: {} }))
    const user = setup(login)
    await user.type(screen.getByLabelText(/E-posta/), 'cem@x.com')
    await user.type(screen.getByLabelText(/^Parola/, { selector: 'input' }), 'yanlis')
    await user.click(screen.getByRole('button', { name: 'Giriş Yap' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('E-posta veya parola hatalı.')
  })

  it('hız sınırı (429) mesajını gösterir', async () => {
    const login = vi.fn().mockRejectedValue(apiError(429, { detail: 'İstek kısıtlandı. 40 saniye sonra tekrar deneyin.', code: 'throttled', errors: {} }))
    const user = setup(login)
    await user.type(screen.getByLabelText(/E-posta/), 'cem@x.com')
    await user.type(screen.getByLabelText(/^Parola/, { selector: 'input' }), 'x')
    await user.click(screen.getByRole('button', { name: 'Giriş Yap' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('İstek kısıtlandı')
  })

  it('parola göster/gizle düğmesi çalışır', async () => {
    const user = setup(vi.fn())
    const input = screen.getByLabelText(/^Parola/, { selector: 'input' })
    expect(input).toHaveAttribute('type', 'password')
    await user.click(screen.getByRole('button', { name: 'Parolayı göster' }))
    expect(input).toHaveAttribute('type', 'text')
  })
})

describe('Register', () => {
  it('boş formda zorunlu alan hatalarını ve KVKK onayını ister', async () => {
    const register = vi.fn()
    const user = userEvent.setup()
    renderWithProviders(<Register />, { auth: { ...guestAuth, register } })
    await user.click(screen.getByRole('button', { name: 'Hesap Oluştur' }))
    expect(await screen.findByText('Adınızı girin')).toBeInTheDocument()
    expect(screen.getByText('Doğum tarihinizi seçin')).toBeInTheDocument()
    expect(screen.getByText('Devam etmek için aydınlatma metnini onaylamalısınız')).toBeInTheDocument()
    expect(register).not.toHaveBeenCalled()
  })

  it('18 yaşından küçükleri istemcide uyarır', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Register />, { auth: guestAuth })
    await user.type(screen.getByLabelText(/Doğum tarihi/), format(subYears(new Date(), 16), 'dd.MM.yyyy'))
    await user.click(screen.getByRole('button', { name: 'Hesap Oluştur' }))
    expect(await screen.findByText('Kayıt için en az 18 yaşında olmalısınız')).toBeInTheDocument()
  })

  it('klavyeyle yazılan doğum tarihi bozulmadan kabul edilir (yıl 0001 hatası yok)', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Register />, { auth: guestAuth })
    const input = screen.getByLabelText(/Doğum tarihi/)
    await user.type(input, '15.03.1998')
    await user.tab()
    expect(input).toHaveValue('15.03.1998')
  })

  it('takvim gelecekteki ehliyet tarihini kabul etmez', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Register />, { auth: guestAuth })
    const input = screen.getByLabelText(/Ehliyet alım tarihi/)
    await user.type(input, format(addYears(new Date(), 1), 'dd.MM.yyyy'))
    await user.tab()
    expect(input).toHaveValue('')
  })

  it('parolalar eşleşmezse uyarır ve parola gücünü gösterir', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Register />, { auth: guestAuth })
    const [pass, pass2] = screen.getAllByLabelText(/^Parola/, { selector: 'input' })
    await user.type(pass, 'Gizli-Parola-9!')
    expect(screen.getByText(/Parola gücü: Güçlü/)).toBeInTheDocument()
    await user.type(pass2, 'baska')
    await user.click(screen.getByRole('button', { name: 'Hesap Oluştur' }))
    expect(await screen.findByText('Parolalar eşleşmiyor')).toBeInTheDocument()
  })
})

describe('parola gücü', () => {
  it('kısa parola zayıf, karma uzun parola güçlü', () => {
    expect(passwordScore('')).toBe(0)
    expect(passwordScore('abc')).toBeLessThanOrEqual(1)
    expect(passwordScore('Gizli-Parola-9!')).toBe(4)
  })
})
