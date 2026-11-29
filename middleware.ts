import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/request'

// Route halaman yang dilindungi autentikasi
const protectedPageRoutes = [
  '/dashboard',
  '/pos',
  '/products',
  '/customers',
  '/reports',
  '/settings',
  '/users',
  '/shifts',
  '/transactions',
]

// Route halaman auth (redirect ke dashboard jika sudah login)
const authPageRoutes = ['/login', '/register', '/forgot-password']

// Route API yang dilindungi (kecuali health, auth public)
const protectedApiRoutes = [
  '/api/products',
  '/api/transactions',
  '/api/shifts',
  '/api/customers',
  '/api/reports',
  '/api/settings',
  '/api/users',
  '/api/outlets',
]

const publicApiRoutes = [
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/refresh',
  '/api/health',
]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // === Handle API Routes ===
  if (pathname.startsWith('/api/')) {
    // Health & public auth tidak perlu token
    const isPublicApi = publicApiRoutes.some((route) => pathname.startsWith(route))
    if (isPublicApi) return NextResponse.next()

    // Cek token untuk API terlindungi
    const isProtectedApi = protectedApiRoutes.some((route) => pathname.startsWith(route))
    if (isProtectedApi) {
      const token = request.cookies.get('access_token')?.value
      if (!token) {
        return NextResponse.json({ error: { code: 'UNAUTHORIZED', message: 'Token diperlukan' } }, { status: 401 })
      }
      // Validasi JWT sederhana (delegate ke route handler untuk detail)
      return NextResponse.next()
    }

    return NextResponse.next()
  }

  // === Handle Page Routes ===
  const isProtectedPage = protectedPageRoutes.some((route) => pathname.startsWith(route))
  const isAuthPage = authPageRoutes.some((route) => pathname.startsWith(route))
  const token = request.cookies.get('access_token')?.value
  const isAuthenticated = !!token

  if (isProtectedPage && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/pos/:path*',
    '/products/:path*',
    '/customers/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/users/:path*',
    '/shifts/:path*',
    '/transactions/:path*',
    '/login',
    '/register',
    '/forgot-password',
    '/api/:path*',
  ],
}
