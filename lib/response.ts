import { NextResponse } from 'next/server'

export function success(data: any, message?: string | null, status = 200, meta?: any) {
  const body: any = { data, message }
  if (meta) {
    body.meta = meta
  }
  return NextResponse.json(body, { status })
}

export function error(message: string, status = 400, details?: any) {
  return NextResponse.json(
    { error: { code: 'ERROR', message, details } },
    { status }
  )
}

export function notFound(message = 'Not found') {
  return error(message, 404)
}

export function unauthorized(message = 'Unauthorized') {
  return error(message, 401)
}

export function forbidden(message = 'Forbidden') {
  return error(message, 403)
}

export function validationError(details: any) {
  return error('Validation error', 422, details)
}
