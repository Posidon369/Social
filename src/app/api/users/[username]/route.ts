import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: { username: string } }) {
  const session = await auth()

  const user = await prisma.user.findUnique({
    where: { username: params.username.toLowerCase() },
    select: {
      id: true,
      username: true,
      name: true,
      bio: true,
      avatar: true,
      createdAt: true,
      _count: {
        select: { posts: true, followers: true, following: true },
      },
    },
  })

  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let followedByMe = false
  if (session?.user?.id && session.user.id !== user.id) {
    const follow = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: session.user.id, followingId: user.id } },
    })
    followedByMe = !!follow
  }

  return NextResponse.json({ ...user, followedByMe })
}

export async function PATCH(req: Request, { params }: { params: { username: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await prisma.user.findUnique({ where: { username: params.username } })
  if (!user || user.id !== session.user.id)
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { name, bio } = await req.json()
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name: name?.trim() || undefined, bio: bio?.trim() || undefined },
    select: { id: true, username: true, name: true, bio: true, avatar: true },
  })

  return NextResponse.json(updated)
}
