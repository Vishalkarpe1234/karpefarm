import { createHash } from 'crypto'
import jwt from 'jsonwebtoken'
import type { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'

export interface TokenPayload {
  userId?: string
  adminId?: string
  email?: string
  role: 'user' | 'admin'
}

// This repository is public, so a hard-coded fallback key would let anyone forge
// an admin token. Without JWT_SECRET, derive a private key from DATABASE_URL.
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (secret && secret !== 'your-super-secret-jwt-key-here') return secret
  if (process.env.DATABASE_URL) {
    return createHash('sha256').update(`karpefarm-jwt:${process.env.DATABASE_URL}`).digest('hex')
  }
  throw new Error('Set JWT_SECRET in the environment variables')
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' })
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as TokenPayload
  } catch {
    return null
  }
}

export function isAdmin(req: NextRequest): boolean {
  const token = req.cookies.get('admin_token')?.value
  return !!token && verifyToken(token)?.role === 'admin'
}

/** The logged-in user's id, or null if logged out, deleted or deactivated. */
export async function getActiveUser(req: NextRequest): Promise<{ userId: string } | null> {
  const token = req.cookies.get('auth_token')?.value
  const userId = token ? verifyToken(token)?.userId : undefined
  if (!userId) return null
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isActive: true } })
  return user?.isActive ? { userId } : null
}
