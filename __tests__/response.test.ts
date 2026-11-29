import { success, error, notFound, unauthorized, forbidden, validationError } from '@/lib/response'

describe('Response Helpers', () => {
  describe('success', () => {
    it('should return 200 with data', () => {
      const res = success({ id: 1 })
      expect(res.status).toBe(200)
    })

    it('should return custom status', () => {
      const res = success({ id: 1 }, 'Created', 201)
      expect(res.status).toBe(201)
    })

    it('should include meta when provided', () => {
      const res = success({ id: 1 }, null, 200, { page: 1, total: 10 })
      expect(res.status).toBe(200)
    })
  })

  describe('error', () => {
    it('should return 400 by default', () => {
      const res = error('Bad request')
      expect(res.status).toBe(400)
    })

    it('should return custom status', () => {
      const res = error('Server error', 500)
      expect(res.status).toBe(500)
    })
  })

  describe('notFound', () => {
    it('should return 404', () => {
      const res = notFound()
      expect(res.status).toBe(404)
    })

    it('should accept custom message', () => {
      const res = notFound('Produk tidak ditemukan')
      expect(res.status).toBe(404)
    })
  })

  describe('unauthorized', () => {
    it('should return 401', () => {
      const res = unauthorized()
      expect(res.status).toBe(401)
    })
  })

  describe('forbidden', () => {
    it('should return 403', () => {
      const res = forbidden()
      expect(res.status).toBe(403)
    })
  })

  describe('validationError', () => {
    it('should return 422', () => {
      const res = validationError({ email: 'Invalid' })
      expect(res.status).toBe(422)
    })
  })
})
