import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Route halaman yang dilindungi autentikasi
const protectedPageRoutes = [
  '/',
  '/dashboard',
  '/pos',
  '/products',
  '/customers',
  '/reports',
  '/settings',
  '/users',
  '/shifts',
  '/transactions',
  '/print',
]

// Route halaman auth (redirect ke dashboard jika sudah login)
const authPageRoutes = ['/login', '/register', '/forgot-password']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Cek token
  const token = request.cookies.get('access_token')?.value
  const isAuthenticated = !!token

  // Cek apakah route dilindungi
  const isProtectedPage = protectedPageRoutes.some((route) =>
    route === '/' ? pathname === '/' : pathname.startsWith(route)
  )
  const isAuthPage = authPageRoutes.some((route) => pathname.startsWith(route))

  // Jika belum login dan mencoba akses route dilindungi -> redirect ke login
  if (isProtectedPage && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Jika sudah login dan akses route auth -> redirect ke dashboard
  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/pos/:path*',
    '/products/:path*',
    '/customers/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/users/:path*',
    '/shifts/:path*',
    '/transactions/:path*',
    '/print/:path*',
    '/login',
    '/register',
    '/forgot-password',
  ],
}
