import api from './api'

export const login = async (credentials) => {
  const { data } = await api.post('/api/auth/login', credentials)
  // API returns { message, user } — prefer returning the user object
  return data?.user ?? data
}

export const signup = async (userData) => {
  const { data } = await api.post('/api/auth/signup', userData)
  return data?.user ?? data
}

export const updatePassword = async (userId, passwordData) => {
  const { data } = await api.put(`/api/auth/password/${userId}`, passwordData)
  return data
}
