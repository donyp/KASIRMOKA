import { getCurrentUser } from '@/lib/auth'
import { success, unauthorized } from '@/lib/response'

export async function GET() {
  const session = await getCurrentUser()
  if (!session) {
    return unauthorized()
  }

  return success({
    user: session.user,
    outlet: session.outlet,
    permissions: session.permissions,
  })
}
