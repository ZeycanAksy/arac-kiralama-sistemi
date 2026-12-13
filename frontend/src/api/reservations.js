import { api, unwrap } from './client'
import { cleanParams } from '../utils/format'

/** Fiyat HER ZAMAN sunucudan gelir; istemci hesaplamaz. */
export const quote = (payload) => unwrap(api.post('/reservations/quote', payload))
export const createReservation = (payload) => unwrap(api.post('/reservations', payload))
export const listReservations = (params = {}) => unwrap(api.get('/reservations', { params: cleanParams(params) }))
export const getReservation = (id) => unwrap(api.get(`/reservations/${id}`))
export const updateReservation = (id, payload) => unwrap(api.patch(`/reservations/${id}`, payload))
export const cancelReservation = (id) => unwrap(api.post(`/reservations/${id}/cancel`))
export const payReservation = (id, payload) => unwrap(api.post(`/reservations/${id}/pay`, payload))
export const validateCoupon = (code) => unwrap(api.post('/coupons/validate', { code }))

// Personel / Admin işlemleri
export const approveReservation = (id) => unwrap(api.post(`/reservations/${id}/approve`))
export const rejectReservation = (id, reason = '') => unwrap(api.post(`/reservations/${id}/reject`, { reason }))
export const deliverReservation = (id) => unwrap(api.post(`/reservations/${id}/deliver`))
export const returnReservation = (id, payload) => unwrap(api.post(`/reservations/${id}/return`, payload))
