import { createContext } from 'react'

/** durum: 'loading' (oturum geri yükleniyor) | 'authenticated' | 'guest' */
export const AuthContext = createContext(null)
