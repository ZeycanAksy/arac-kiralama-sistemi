import { STORAGE_KEYS } from '../utils/constants'

/**
 * TOKEN SAKLAMA KARARI (seçenek A)
 *  - access token  : yalnızca BELLEKTE (JS değişkeni). Sayfa yenilenince kaybolur; XSS ile
 *                    localStorage'dan okunup çalınamaz, ömrü zaten 15 dakika.
 *  - refresh token : localStorage. Sayfa yenilemede oturumun korunması için gerekli.
 *                    Risk: XSS olursa okunabilir. Hafifletme: backend refresh'i her kullanımda
 *                    değiştirir (rotasyon) ve eskisini kara listeye alır; çıkışta iptal edilir;
 *                    React varsayılan olarak çıktıyı kaçışlar, kodda dangerouslySetInnerHTML yoktur.
 *  - En güvenli alternatif httpOnly çerezdir; backend refresh'i çerezle vermediği için seçilmedi.
 */
let accessToken = null
let memoryRefresh = null // localStorage kullanılamıyorsa (gizli sekme, test ortamı) yedek

const storage = () => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

export const tokenStore = {
  getAccess: () => accessToken,
  setAccess: (token) => {
    accessToken = token || null
  },
  getRefresh: () => {
    try {
      return storage()?.getItem(STORAGE_KEYS.REFRESH_TOKEN) ?? memoryRefresh
    } catch {
      return memoryRefresh
    }
  },
  setRefresh: (token) => {
    memoryRefresh = token || null
    try {
      if (token) storage()?.setItem(STORAGE_KEYS.REFRESH_TOKEN, token)
      else storage()?.removeItem(STORAGE_KEYS.REFRESH_TOKEN)
    } catch {
      /* yok sayılır */
    }
  },
  /** login / refresh yanıtından ({access, refresh?}) hem access hem (varsa) yeni refresh'i kaydeder */
  setTokens: ({ access, refresh }) => {
    if (access) tokenStore.setAccess(access)
    if (refresh) tokenStore.setRefresh(refresh)
  },
  clear: () => {
    tokenStore.setAccess(null)
    tokenStore.setRefresh(null)
  },
}
