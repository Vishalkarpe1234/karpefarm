export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAdmin } from '@/lib/auth'
import bcrypt from 'bcryptjs'

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const users = await prisma.user.findMany({
    where: { role: 'user' },
    select: { id: true, name: true, email: true, phone: true, address: true, isActive: true, role: true, createdAt: true, loginActivity: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ users })
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { userId, name, email, phone, address, isActive, password } = await req.json()

  // Login looks emails up in lower case
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : undefined
  if (normalizedEmail === '') return NextResponse.json({ error: 'Email is required' }, { status: 400 })
  if (normalizedEmail) {
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (existing && existing.id !== userId) {
      return NextResponse.json({ error: 'Another user already has this email' }, { status: 400 })
    }
  }

  const updateData: Record<string, unknown> = { name, email: normalizedEmail, phone, address, isActive }
  if (password) updateData.password = await bcrypt.hash(password, 12)

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: { id: true, name: true, email: true, phone: true, address: true, isActive: true, role: true },
  })
  return NextResponse.json({ user })
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { userId } = await req.json()
  await prisma.user.delete({ where: { id: userId } })
  return NextResponse.json({ success: true })
}
