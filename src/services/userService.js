import api from './api'
import { getBackendRole, normalizeList, normalizeUser } from '../utils/helpers'

export const createUser = async (userData) => {
  const payload = {
    ...userData,
    role: getBackendRole(userData.role),
  }
  const { data } = await api.post('/api/users', payload)
  return normalizeUser(data)
}

export const getUsers = async (params = {}) => {
  const requestParams = { ...params }
  if (requestParams.role !== undefined && requestParams.role !== '') {
    requestParams.role = getBackendRole(requestParams.role)
  }
  const { data } = await api.get('/api/users', { params: requestParams })
  return normalizeList(data, normalizeUser)
}

export const getStoreOwners = async () => {
  const { data } = await api.get('/api/users', { params: { role: 'store_owner' } })
  return normalizeList(data, normalizeUser)
}

export const getUserById = async (userId) => {
  const { data } = await api.get(`/api/users/${userId}`)
  return normalizeUser(data)
}

export const getUserStats = async () => {
  const { data } = await api.get('/api/users/stats/overview')
  return data
}
