import toast from 'react-hot-toast'

/**
 * Backend hata formatı: { detail, code, errors: { alan: [mesajlar] } }
 * Bu yardımcı tüm ekranlarda tek tip davranış sağlar:
 *  - alan hataları -> form alanlarının altında (react-hook-form setError)
 *  - genel hatalar (detail, non_field_errors, ağ hatası) -> toast
 */

const NETWORK_MESSAGE = 'Sunucuya ulaşılamıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.'

export function parseApiError(error) {
  const response = error?.response
  if (!response) {
    return { status: 0, code: 'network_error', message: error?.message && !error.isAxiosError ? error.message : NETWORK_MESSAGE, fieldErrors: {}, isNetwork: true }
  }
  const data = response.data
  const isJson = data && typeof data === 'object' && !Array.isArray(data)
  const fieldErrors = {}
  if (isJson && data.errors && typeof data.errors === 'object') {
    for (const [field, messages] of Object.entries(data.errors)) {
      fieldErrors[field] = (Array.isArray(messages) ? messages : [messages]).map(String)
    }
  }
  let message = isJson && data.detail ? String(data.detail) : ''
  if (!message) {
    message = response.status >= 500 ? 'Sunucuda beklenmeyen bir hata oluştu. Lütfen daha sonra tekrar deneyin.' : 'İşlem tamamlanamadı.'
  }
  return {
    status: response.status,
    code: (isJson && data.code) || 'error',
    message,
    fieldErrors,
    isNetwork: false,
  }
}

/** Genel (alana bağlı olmayan) mesajlar */
export const generalMessages = (parsed) => parsed.fieldErrors.non_field_errors ?? []

/**
 * Hatayı işler. Dönen değer çağıran tarafa kalan bilgiyi verir.
 * @param error       axios hatası
 * @param opts.setError  react-hook-form setError (verilirse alan hataları forma yazılır)
 * @param opts.fields    formdaki geçerli alan adları; listede olmayan alan hataları toast'a düşer
 * @param opts.silent    true ise toast göstermez
 */
export function handleApiError(error, { setError, fields, silent = false } = {}) {
  const parsed = parseApiError(error)
  const leftovers = []
  let appliedToFields = 0

  for (const [field, messages] of Object.entries(parsed.fieldErrors)) {
    const known = setError && field !== 'non_field_errors' && (!fields || fields.includes(field))
    if (known) {
      setError(field, { type: 'server', message: messages[0] })
      appliedToFields += 1
    } else {
      leftovers.push(...messages)
    }
  }

  if (!silent) {
    if (leftovers.length) {
      leftovers.forEach((m) => toast.error(m))
    } else if (!appliedToFields) {
      toast.error(parsed.message)
    }
  }
  return { ...parsed, appliedToFields, leftovers }
}

/** Ekranda gösterilecek tek satırlık hata metni (ErrorState vb. için) */
export const errorMessage = (error) => parseApiError(error).message

/**
 * Kullanıcıya gösterilecek EN anlaşılır tek mesaj: önce genel (non_field) hata, sonra ilk alan hatası,
 * yoksa detail. Örn. "'Premium' kategorisi için en az 25 yaşında olmalısınız."
 */
export function firstErrorMessage(error) {
  const parsed = parseApiError(error)
  const general = parsed.fieldErrors.non_field_errors?.[0]
  if (general) return general
  const first = Object.values(parsed.fieldErrors)[0]?.[0]
  return first ?? parsed.message
}
