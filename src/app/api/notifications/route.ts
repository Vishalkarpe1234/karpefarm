export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getActiveUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getActiveUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const notifications = await prisma.notification.findMany({
    where: { userId: user.userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  const unreadCount = await prisma.notification.count({ where: { userId: user.userId, isRead: false } })
  return NextResponse.json({ notifications, unreadCount })
}

export async function PUT(req: NextRequest) {
  const user = await getActiveUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { notificationId } = await req.json()

  if (notificationId === 'all') {
    await prisma.notification.updateMany({ where: { userId: user.userId }, data: { isRead: true } })
  } else {
    await prisma.notification.updateMany({ where: { id: String(notificationId), userId: user.userId }, data: { isRead: true } })
  }
  return NextResponse.json({ success: true })
}
