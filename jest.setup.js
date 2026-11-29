require('@testing-library/jest-dom')

// Mock next/server for response helper tests
global.Request = class Request {
  constructor(input, init) {
    this.url = input
    this.method = init?.method || 'GET'
    this.headers = new Map()
    this.body = init?.body
  }
}

global.Response = class Response {
  constructor(body, init) {
    this.body = body
    this.status = init?.status || 200
    this.headers = new Map()
  }
  json() {
    return Promise.resolve(JSON.parse(this.body))
  }
}

// Mock next/server
jest.mock('next/server', () => {
  return {
    NextResponse: {
      json: (data, init) => {
        const response = {
          status: init?.status || 200,
          json: () => Promise.resolve(data),
          body: data,
        }
        return response
      },
    },
  }
})

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

// Mock next/headers
jest.mock('next/headers', () => ({
  cookies: () => ({
    get: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
  }),
}))

// Mock environment variables
process.env.NEXTAUTH_SECRET = 'test-secret-key-for-jwt-signing'
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test'
process.env.NODE_ENV = 'test'
