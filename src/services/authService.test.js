import { beforeEach, describe, expect, it, vi } from 'vitest'
import api from './api'
import * as authService from './authService'

vi.mock('./api', () => ({
  default: {
    post: vi.fn(),
    put: vi.fn(),
  },
}))

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('login posts credentials to the login endpoint', async () => {
    const credentials = { email: 'user@example.com', password: 'Password1!' }
    const user = { id: '1', email: credentials.email, role: 'user' }
    api.post.mockResolvedValue({ data: user })

    const result = await authService.login(credentials)

    expect(api.post).toHaveBeenCalledWith('/api/auth/login', credentials)
    expect(result).toEqual(user)
  })

  it('signup posts user data to the signup endpoint', async () => {
    const payload = {
      name: 'Test User With Long Name',
      email: 'new@example.com',
      address: '123 Main Street',
      password: 'Password1!',
    }
    const user = { id: '2', ...payload, role: 'user' }
    api.post.mockResolvedValue({ data: user })

    const result = await authService.signup(payload)

    expect(api.post).toHaveBeenCalledWith('/api/auth/signup', payload)
    expect(result).toEqual(user)
  })

  it('updatePassword puts password data to the correct endpoint', async () => {
    const passwordData = { currentPassword: 'Password1!', newPassword: 'NewPass1!' }
    api.put.mockResolvedValue({ data: { message: 'updated' } })

    const result = await authService.updatePassword('user-1', passwordData)

    expect(api.put).toHaveBeenCalledWith('/api/auth/password/user-1', passwordData)
    expect(result).toEqual({ message: 'updated' })
  })
})
