export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getActiveUser, isAdmin } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const user = await getActiveUser(req)
  if (!user) return NextResponse.json({ error: 'Login required to contact us' }, { status: 401 })

  const dbUser = await prisma.user.findUnique({ where: { id: user.userId } })
  if (!dbUser) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { subject, message } = await req.json()
  if (!message?.trim()) return NextResponse.json({ error: 'Please write a message' }, { status: 400 })

  const contact = await prisma.contact.create({
    data: { userId: user.userId, userName: dbUser.name, userEmail: dbUser.email, subject: subject || '', message },
  })
  return NextResponse.json({ contact }, { status: 201 })
}

export async function GET(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const contacts = await prisma.contact.findMany({ orderBy: { createdAt: 'desc' } })
  return NextResponse.json({ contacts })
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { contactId } = await req.json()
  await prisma.contact.delete({ where: { id: contactId } })
  return NextResponse.json({ success: true })
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { contactId, status, adminReply } = await req.json()
  if (status === 'replied' && !adminReply?.trim()) {
    return NextResponse.json({ error: 'Please write a reply' }, { status: 400 })
  }
  const contact = await prisma.contact.update({
    where: { id: contactId },
    data: { status: status || 'new', adminReply: adminReply || '', isRead: true },
  })

  if (status === 'replied' && contact.userId) {
    await prisma.notification.create({
      data: {
        userId: contact.userId,
        title: contact.subject ? `Reply from Karpe Farm - ${contact.subject}` : 'Reply from Karpe Farm',
        message: adminReply,
        type: 'message',
      },
    })
  }
  return NextResponse.json({ contact })
}
