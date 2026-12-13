import { api, unwrap } from './client'

export const createCorporateQuote = (payload) => unwrap(api.post('/corporate-quotes', payload))
export const listCorporateQuotes = () => unwrap(api.get('/corporate-quotes'))
export const updateCorporateQuote = (id, payload) => unwrap(api.patch(`/corporate-quotes/${id}`, payload))
export const deleteCorporateQuote = (id) => unwrap(api.delete(`/corporate-quotes/${id}`))