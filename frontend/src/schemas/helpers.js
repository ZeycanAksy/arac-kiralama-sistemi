import { z } from 'zod'

/**
 * Zorunlu tarih alanı. `z.date()` tek başına boş değerde "tür hatası" üretir ve bu hata, formdaki
 * DİĞER tüm kontrollerin (yaş, parola eşleşmesi, tarih sırası) çalışmasını engeller. Zorunluluğu
 * refine ile kontrol etmek hatayı yalnızca ilgili alana yazar, diğer kontroller çalışmaya devam eder.
 */
export const requiredDate = (message) => z.date().nullish().refine((d) => d instanceof Date, { error: message })
