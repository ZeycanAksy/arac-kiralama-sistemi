const FOLD_MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

/** Küçük harf + Türkçe karakterleri sadeleştir ("Kadıköy" -> "kadikoy"): arama ve eşleştirmede kullanılır */
export const fold = (text = '') => text.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, (c) => FOLD_MAP[c])
