export const dynamic = "force-dynamic"
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { isAdmin } from '@/lib/auth'
import { ADMIN_SECTION } from '@/lib/adminAccount'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const section = searchParams.get('section')

    if (section === ADMIN_SECTION) return NextResponse.json({ content: null })
    if (section) {
      const content = await prisma.content.findUnique({ where: { section } })
      return NextResponse.json({ content })
    }

    const contents = await prisma.content.findMany({ where: { section: { not: ADMIN_SECTION } } })
    return NextResponse.json({ contents })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  try {
    const { section, title, subtitle, description, image, extraData } = await req.json()
    if (!section || section === ADMIN_SECTION) {
      return NextResponse.json({ error: 'Invalid section' }, { status: 400 })
    }

    const content = await prisma.content.upsert({
      where: { section },
      update: { title: title || '', subtitle: subtitle || '', description: description || '', image: image || '', extraData },
      create: { section, title: title || '', subtitle: subtitle || '', description: description || '', image: image || '', extraData },
    })
    return NextResponse.json({ content })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
