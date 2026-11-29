'use client'

import * as React from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description?: string
  className?: string
  children: React.ReactNode
  closeOnEsc?: boolean
  closeOnClickOutside?: boolean
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  className,
  children,
  closeOnEsc = true,
  closeOnClickOutside = true,
}: ModalProps) {
  const handleKeyDown = React.useCallback(
    (e: KeyboardEvent) => {
      if (closeOnEsc && e.key === 'Escape') {
        onOpenChange(false)
      }
    },
    [closeOnEsc, onOpenChange]
  )

  React.useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, handleKeyDown])

  if (!open) return null

  return (
    <div
      className={cn('fixed inset-0 z-50 flex items-center justify-center', className)}
      onClick={closeOnClickOutside ? () => onOpenChange(false) : undefined}
    >
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={(e) => e.stopPropagation()} />
      <div
        className={cn(
          'relative w-full max-w-lg p-6 bg-white rounded-lg shadow-xl border border-gray-200',
          'max-h-[90vh] overflow-y-auto'
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <button
              onClick={() => onOpenChange(false)}
              className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {description && <p className="text-sm text-gray-500 mb-6">{description}</p>}
        <div className="mt-4">{children}</div>
      </div>
    </div>
  )
}
