export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getActiveUser } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const user = await getActiveUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const orders = await prisma.order.findMany({ where: { userId: user.userId }, orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ orders })
}

export async function POST(req: NextRequest) {
  const user = await getActiveUser(req)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { productId, buyerName, buyerPhone, buyerAddress } = await req.json()

  if (!productId || !buyerName || !buyerPhone || !buyerAddress) {
    return NextResponse.json({ error: 'Please fill in all required fields' }, { status: 400 })
  }

  const product = await prisma.product.findUnique({ where: { id: String(productId) } })
  if (!product?.isActive) return NextResponse.json({ error: 'This product is no longer available' }, { status: 404 })
  const productName = product.name

  const order = await prisma.order.create({
    data: {
      userId: user.userId,
      productId,
      productName,
      // "Learn to Grow" requests are enquiries, so no price is charged
      productPrice: 0,
      quantity: 1,
      totalAmount: 0,
      buyerName,
      buyerPhone,
      buyerAddress,
      status: 'pending',
    },
  })

  await prisma.notification.create({
    data: {
      userId: user.userId,
      orderId: order.id,
      title: 'Request Sent!',
      message: `Your request for "${productName}" has been sent to Karpe Farm. We will contact you at ${buyerPhone} directly. Thank you!`,
      type: 'order',
    },
  })

  return NextResponse.json({ order }, { status: 201 })
}
