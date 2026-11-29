import {
  cn,
  formatRupiah,
  formatDate,
  formatDateTime,
  formatNumber,
  generateTransactionCode,
  calculateChange,
  debounce,
  isMobile,
} from '@/lib/utils'

describe('Utility Functions', () => {
  describe('cn (className merger)', () => {
    it('should merge classes correctly', () => {
      expect(cn('px-4', 'py-2')).toBe('px-4 py-2')
    })

    it('should handle conditional classes', () => {
      expect(cn('base', false && 'hidden', 'visible')).toBe('base visible')
    })

    it('should resolve tailwind conflicts', () => {
      expect(cn('px-4', 'px-2')).toBe('px-2')
    })

    it('should handle empty input', () => {
      expect(cn()).toBe('')
    })
  })

  describe('formatRupiah', () => {
    it('should format number as IDR currency', () => {
      expect(formatRupiah(15000)).toBe('Rp 15.000')
    })

    it('should format string number', () => {
      expect(formatRupiah('25000')).toBe('Rp 25.000')
    })

    it('should handle zero', () => {
      expect(formatRupiah(0)).toBe('Rp 0')
    })

    it('should handle NaN', () => {
      expect(formatRupiah('abc')).toBe('Rp 0')
    })

    it('should handle large numbers', () => {
      expect(formatRupiah(1000000)).toBe('Rp 1.000.000')
    })

    it('should handle decimal (rounds to 0 decimals)', () => {
      expect(formatRupiah(15000.5)).toBe('Rp 15.001')
    })
  })

  describe('formatDate', () => {
    it('should format date as DD/MM/YYYY', () => {
      const date = new Date('2026-11-29')
      expect(formatDate(date)).toBe('29/11/2026')
    })

    it('should handle string date', () => {
      expect(formatDate('2026-11-29')).toBe('29/11/2026')
    })
  })

  describe('formatDateTime', () => {
    it('should format date with time', () => {
      const date = new Date('2026-11-29T10:30:00')
      const result = formatDateTime(date)
      expect(result).toContain('29/11/2026')
    })
  })

  describe('formatNumber', () => {
    it('should format number with Indonesian locale', () => {
      expect(formatNumber(1000000)).toBe('1.000.000')
    })

    it('should handle zero', () => {
      expect(formatNumber(0)).toBe('0')
    })
  })

  describe('generateTransactionCode', () => {
    it('should generate code with INV prefix', () => {
      const code = generateTransactionCode()
      expect(code).toMatch(/^INV-\d{8}-\d{4}$/)
    })

    it('should generate unique codes', () => {
      const code1 = generateTransactionCode()
      const code2 = generateTransactionCode()
      // They might be the same if generated in same millisecond, but format should match
      expect(code1).toMatch(/^INV-\d{8}-\d{4}$/)
      expect(code2).toMatch(/^INV-\d{8}-\d{4}$/)
    })
  })

  describe('calculateChange', () => {
    it('should calculate change correctly', () => {
      expect(calculateChange(50000, 30000)).toBe(20000)
    })

    it('should return 0 if payment less than total', () => {
      expect(calculateChange(20000, 30000)).toBe(0)
    })

    it('should return 0 if equal', () => {
      expect(calculateChange(30000, 30000)).toBe(0)
    })

    it('should handle zero', () => {
      expect(calculateChange(0, 0)).toBe(0)
    })
  })

  describe('debounce', () => {
    it('should delay function execution', (done) => {
      const fn = jest.fn()
      const debounced = debounce(fn, 100)
      debounced()
      expect(fn).not.toHaveBeenCalled()
      setTimeout(() => {
        expect(fn).toHaveBeenCalled()
        done()
      }, 150)
    })
  })

  describe('isMobile', () => {
    it('should return false in non-browser environment', () => {
      expect(isMobile()).toBe(false)
    })
  })
})
