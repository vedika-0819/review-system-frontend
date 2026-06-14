import api from './api'

export const getAdminDashboard = async () => {
  const { data } = await api.get('/api/dashboard/admin')
  return data
}

export const getUserDashboard = async (userId) => {
  const { data } = await api.get(`/api/dashboard/user/${userId}`)
  return data
}

export const getOwnerDashboard = async (ownerId) => {
  const { data } = await api.get(`/api/dashboard/owner/${ownerId}`)
  return data
}
