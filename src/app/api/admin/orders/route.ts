export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAdmin } from '@/lib/auth'

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } })
  const users = await prisma.user.findMany({
    where: { id: { in: orders.map((o) => o.userId) } },
    select: { id: true, name: true, email: true },
  })
  const usersById = new Map(users.map((u) => [u.id, u]))
  return NextResponse.json({ orders: orders.map((o) => ({ ...o, user: usersById.get(o.userId) || null })) })
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { orderId, status, adminComment } = await req.json()

  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status, adminComment: adminComment || '' },
  })

  const statusMessages: Record<string, string> = {
    approved: 'Your order has been approved! We will process it shortly.',
    coming_soon: 'Your order is coming soon! Estimated delivery in 2-3 days.',
    out_of_stock: 'Sorry, the product is currently out of stock.',
    delivered: 'Your order has been delivered successfully!',
    cannot_deliver: 'We are unable to deliver your order at this time.',
    cancelled: 'Your order has been cancelled.',
  }

  const message = [statusMessages[status], adminComment && `Note: ${adminComment}`].filter(Boolean).join(' ')
  if (message) {
    await prisma.notification.create({
      data: {
        userId: order.userId,
        orderId: order.id,
        title: `Order Update - ${order.productName}`,
        message,
        type: 'order',
      },
    })
  }

  return NextResponse.json({ order })
}
