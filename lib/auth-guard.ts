import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { DEMO_ADMIN } from '@/lib/constants'

export const READ_ONLY_MESSAGE =
  'The demo admin account is read-only, so changes are not saved'

// True for the shared demo admin, which may look at everything in the
// admin area but change nothing
export function isReadOnlyAdmin(email?: string | null) {
  return email?.toLowerCase() === DEMO_ADMIN.email.toLowerCase()
}

export async function requireAdmin() {
  const session = await auth()

  if (session?.user?.role !== 'admin') {
    redirect('/unauthorized')
  }

  return session
}

// For server actions: throws instead of redirecting, so the error
// can be caught and returned to the client as a normal message
export async function assertAdmin() {
  const session = await auth()

  if (session?.user?.role !== 'admin') {
    throw new Error('Unauthorized')
  }

  return session
}

// For server actions that change data: also refuses the read-only demo admin
export async function assertAdminCanWrite() {
  const session = await assertAdmin()

  if (isReadOnlyAdmin(session.user?.email)) {
    throw new Error(READ_ONLY_MESSAGE)
  }

  return session
}
