import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '@/lib/auth'

describe('Auth Utilities', () => {
  const payload = {
    userId: 'test-user-id',
    email: 'test@example.com',
    role: 'kasir',
    outletId: 'test-outlet-id',
  }

  describe('JWT Tokens', () => {
    it('should sign and verify access token', () => {
      const token = signAccessToken(payload)
      expect(token).toBeTruthy()
      expect(typeof token).toBe('string')

      const verified = verifyAccessToken(token)
      expect(verified).not.toBeNull()
      expect(verified?.userId).toBe(payload.userId)
      expect(verified?.email).toBe(payload.email)
      expect(verified?.role).toBe(payload.role)
      expect(verified?.outletId).toBe(payload.outletId)
    })

    it('should sign and verify refresh token', () => {
      const token = signRefreshToken(payload)
      expect(token).toBeTruthy()

      const verified = verifyRefreshToken(token)
      expect(verified).not.toBeNull()
      expect(verified?.userId).toBe(payload.userId)
    })

    it('should return null for invalid access token', () => {
      const verified = verifyAccessToken('invalid-token')
      expect(verified).toBeNull()
    })

    it('should return null for invalid refresh token', () => {
      const verified = verifyRefreshToken('invalid-token')
      expect(verified).toBeNull()
    })

    it('should return null for empty token', () => {
      expect(verifyAccessToken('')).toBeNull()
      expect(verifyRefreshToken('')).toBeNull()
    })
  })
})
