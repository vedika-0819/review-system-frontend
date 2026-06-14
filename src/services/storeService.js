import api from './api'

const buildStorePayload = (storeData) => ({
  ...storeData,
  owner_id: storeData.ownerId ?? storeData.owner_id,
})

export const createStore = async (storeData) => {
  const payload = buildStorePayload(storeData)
  const { data } = await api.post('/api/stores', payload)
  return data
}

export const getStores = async (params = {}) => {
  const { data } = await api.get('/api/stores', { params })
  return data
}

export const searchStores = async (query) => {
  const { data } = await api.get('/api/stores/search', {
    params: {
      name: query,
      address: query,
    },
  })
  return data
}

export const getStoreById = async (id) => {
  const { data } = await api.get(`/api/stores/${id}`)
  return data
}

export const updateStore = async (id, storeData) => {
  const payload = buildStorePayload(storeData)
  const { data } = await api.put(`/api/stores/${id}`, payload)
  return data
}

export const deleteStore = async (id) => {
  const { data } = await api.delete(`/api/stores/${id}`)
  return data
}
