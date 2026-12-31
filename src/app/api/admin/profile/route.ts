export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { isAdmin } from '@/lib/auth'
import { adminUsername, checkAdminPassword, getAdminProfile, saveAdminProfile } from '@/lib/adminAccount'

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { newUsername, newPassword, currentPassword, phone, photo } = await req.json()
    const profile = await getAdminProfile()

    const username = typeof newUsername === 'string' ? newUsername.trim() : ''
    const changesUsername = !!username && username !== adminUsername(profile)
    if (changesUsername || newPassword) {
      if (!(await checkAdminPassword(profile, currentPassword))) {
        return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 })
      }
    }
    if (newPassword) {
      if (typeof newPassword !== 'string' || newPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
      }
      profile.passwordHash = await bcrypt.hash(newPassword, 12)
    }
    if (changesUsername) profile.username = username
    if (typeof phone === 'string') profile.phone = phone
    if (typeof photo === 'string') profile.photo = photo

    await saveAdminProfile(profile)
    return NextResponse.json({ success: true, username: adminUsername(profile) })
  } catch (err) {
    console.error('[ADMIN PROFILE ERROR]', err)
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  // The dashboard uses this as its login check, so a database error must not log the admin out
  const profile = await getAdminProfile().catch(() => ({}) as Awaited<ReturnType<typeof getAdminProfile>>)
  return NextResponse.json({
    admin: { username: adminUsername(profile), role: 'admin', phone: profile.phone || '', photo: profile.photo || '' },
  })
}
