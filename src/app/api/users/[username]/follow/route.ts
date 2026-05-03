import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(_req: Request, { params }: { params: { username: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const target = await prisma.user.findUnique({ where: { username: params.username } })
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (target.id === session.user.id)
    return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: session.user.id, followingId: target.id } },
  })

  if (existing) {
    await prisma.follow.delete({ where: { id: existing.id } })
    const count = await prisma.follow.count({ where: { followingId: target.id } })
    return NextResponse.json({ following: false, followerCount: count })
  }

  await prisma.follow.create({ data: { followerId: session.user.id, followingId: target.id } })
  const count = await prisma.follow.count({ where: { followingId: target.id } })
  return NextResponse.json({ following: true, followerCount: count })
}
