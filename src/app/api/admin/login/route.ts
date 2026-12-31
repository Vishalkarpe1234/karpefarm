export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { signToken } from '@/lib/auth'
import { adminUsername, checkAdminPassword, getAdminProfile } from '@/lib/adminAccount'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    const profile = await getAdminProfile()
    if (username !== adminUsername(profile) || !(await checkAdminPassword(profile, password))) {
      return NextResponse.json({ error: 'Invalid admin credentials' }, { status: 401 })
    }

    const token = signToken({ adminId: 'admin', role: 'admin' })

    const response = NextResponse.json({
      success: true,
      admin: { username: adminUsername(profile), role: 'admin' },
    })
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    })
    return response
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
