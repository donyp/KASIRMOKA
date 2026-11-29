import { redirect } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'

export default function HomePage() {
  const { isAuthenticated } = useAuth()

  if (isAuthenticated) {
    redirect('/dashboard')
  }

  redirect('/login')
}
