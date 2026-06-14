import api from './api'

export const createRating = async (ratingData) => {
  const { data } = await api.post('/api/ratings', ratingData)
  return data
}

export const updateRating = async (ratingId, ratingData) => {
  const { data } = await api.put(`/api/ratings/${ratingId}`, ratingData)
  return data
}

export const getRatingsByStore = async (storeId) => {
  const { data } = await api.get(`/api/ratings/store/${storeId}`)
  return data
}

export const getStoreAverageRating = async (storeId) => {
  const { data } = await api.get(`/api/ratings/store/${storeId}/average`)
  return data
}

export const getUserStoreRating = async (userId, storeId) => {
  const { data } = await api.get(`/api/ratings/user/${userId}/store/${storeId}`)
  return data
}
