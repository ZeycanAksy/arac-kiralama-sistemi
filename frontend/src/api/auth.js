import { api, unwrap } from './client'

export const checkEmail = (email) => unwrap(api.post('/auth/check-email', { email }))
export const login = (email, password) => unwrap(api.post('/auth/login', { email, password }))
export const register = (payload) => unwrap(api.post('/auth/register', payload))
export const logout = (refresh) => api.post('/auth/logout', { refresh })
export const getMe = () => unwrap(api.get('/auth/me'))
export const updateMe = (payload) => unwrap(api.patch('/auth/me', payload))
export const changePassword = (payload) => api.post('/auth/change-password', payload)