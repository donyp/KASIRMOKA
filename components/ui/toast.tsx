'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

interface Toast {
  id: string
  title: string
  description?: string
  variant: 'success' | 'error' | 'warning' | 'info'
  duration?: number
}

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 5000

type ToastAction = {
  type: 'ADD_TOAST'
  toast: Toast
} | {
  type: 'REMOVE_TOAST'
  toastId: string
}

type State = {
  toasts: Toast[]
}

const reducer = (state: State, action: ToastAction): State => {
  switch (action.type) {
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
    default:
      return state
  }
}

let count = 0
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

const toastVariants = {
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  warning: 'bg-orange-600 text-white',
  info: 'bg-blue-600 text-white',
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(reducer, { toasts: [] })

  const addToast = (toast: Omit<Toast, 'id'>) => {
    const id = genId()
    dispatch({ type: 'ADD_TOAST', toast: { ...toast, id } })

    if (toast.duration !== 0) {
      setTimeout(() => {
        dispatch({ type: 'REMOVE_TOAST', toastId: id })
      }, toast.duration ?? TOAST_REMOVE_DELAY)
    }
  }

  const removeToast = (id: string) => {
    dispatch({ type: 'REMOVE_TOAST', toastId: id })
  }

  return (
    <ToastContext.Provider value={{ toasts: state.toasts, addToast, removeToast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {state.toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              'pointer-events-auto flex w-full items-center gap-4 px-4 py-3 rounded-md shadow-lg border',
              'transition-all duration-300 transform translate-y-0',
              toastVariants[toast.variant]
            )}
          >
            <div className="flex flex-col">
              <h4 className="font-semibold text-sm">{toast.title}</h4>
              {toast.description && (
                <p className="text-xs opacity-90">{toast.description}</p>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="absolute right-2 top-2 text-white opacity-70 hover:opacity-100"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

const ToastContext = React.createContext<{
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
}>({ toasts: [], addToast: () => {}, removeToast: () => {} })

// toast.context = ToastContext (removed - not needed)

export function useToast() {
  const context = React.useContext(ToastContext)
  if (!context) throw new Error('useToast must be used within ToastProvider')
  return context
}

interface ToastProps {
  title: string
  description?: string
  variant?: 'success' | 'error' | 'warning' | 'info'
}

export function Toast({ title, description, variant = 'info' }: ToastProps) {
  const { addToast } = useToast()
  React.useEffect(() => {
    addToast({ title, description, variant })
  }, [addToast, title, description, variant])
  return null
}
