import bcrypt from 'bcryptjs'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/db'

// Admin profile changes live in a private row of the Content table, so no
// database migration is needed. The content API must never return this row.
export const ADMIN_SECTION = 'admin-profile'

export interface AdminProfile {
  username?: string
  passwordHash?: string
  phone?: string
  photo?: string
}

export async function getAdminProfile(): Promise<AdminProfile> {
  try {
    const row = await prisma.content.findUnique({ where: { section: ADMIN_SECTION } })
    return (row?.extraData as AdminProfile | null) || {}
  } catch (err) {
    // P2021: tables not created yet, so the environment variables still apply
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2021') return {}
    throw err
  }
}

export async function saveAdminProfile(profile: AdminProfile) {
  const extraData = profile as Prisma.InputJsonObject
  await prisma.content.upsert({
    where: { section: ADMIN_SECTION },
    update: { extraData },
    create: { section: ADMIN_SECTION, extraData },
  })
}

export function adminUsername(profile: AdminProfile): string {
  return profile.username || process.env.ADMIN_USERNAME || 'admin'
}

export async function checkAdminPassword(profile: AdminProfile, password: unknown): Promise<boolean> {
  if (typeof password !== 'string') return false
  if (profile.passwordHash) return bcrypt.compare(password, profile.passwordHash)
  return password === (process.env.ADMIN_PASSWORD || 'Admin@123456')
}
