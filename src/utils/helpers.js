export const AUTH_STORAGE_KEY = 'reviewSystemAuth'

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
  OWNER: 'owner',
}

const ROLE_MAP = {
  admin: 'admin',
  normal_user: 'user',
  store_owner: 'owner',
  user: 'user',
  owner: 'owner',
}

const ROLE_LABELS = {
  admin: 'Administrator',
  user: 'Normal User',
  owner: 'Store Owner',
}

export const normalizeRole = (role) => {
  if (!role) return role
  const normalized = role.toString().toLowerCase()
  return ROLE_MAP[normalized] ?? role
}

export const getRoleLabel = (role) => {
  return ROLE_LABELS[normalizeRole(role)] ?? role
}

export const getBackendRole = (role) => {
  switch (normalizeRole(role)) {
    case ROLES.ADMIN:
      return 'admin'
    case ROLES.OWNER:
      return 'store_owner'
    default:
      return 'normal_user'
  }
}

export const getHomeRoute = (role) => {
  switch (normalizeRole(role)) {
    case ROLES.ADMIN:
      return '/admin'
    case ROLES.OWNER:
      return '/owner'
    default:
      return '/stores'
  }
}

export const getErrorMessage = (error) => {
  if (typeof error === 'string') return error
  if (error?.message) return error.message
  if (error?.response?.data?.message) return error.response.data.message
  return 'An unexpected error occurred'
}

export const formatDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const normalizeUser = (user) => {
  if (!user) return user
  return {
    ...user,
    role: normalizeRole(user.role),
  }
}

export const normalizeList = (data, mapFn = (item) => item) => {
  if (Array.isArray(data)) return data.map(mapFn)
  if (data?.data && Array.isArray(data.data)) return data.data.map(mapFn)
  if (data?.users && Array.isArray(data.users)) return data.users.map(mapFn)
  if (data?.stores && Array.isArray(data.stores)) return data.stores.map(mapFn)
  if (data?.ratings && Array.isArray(data.ratings)) return data.ratings.map(mapFn)
  return []
}

export const normalizeStats = (stats) => {
  if (!stats) return stats
  if (stats.stats) return normalizeStats(stats.stats)
  return stats
}

export const getUserId = (user) => user?.id ?? user?._id ?? user?.userId

export const getStoreId = (store) => store?.id ?? store?._id

export const getRatingId = (rating) => rating?.id ?? rating?._id
