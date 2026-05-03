import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const postSelect = {
  id: true,
  content: true,
  createdAt: true,
  author: { select: { id: true, username: true, name: true, avatar: true } },
  _count: { select: { likes: true, comments: true } },
}

export async function GET(req: Request) {
  const session = await auth()
  const { searchParams } = new URL(req.url)
  const feed = searchParams.get('feed') ?? 'global'
  const cursor = searchParams.get('cursor')
  const take = 20

  let whereClause = {}
  if (feed === 'following' && session?.user?.id) {
    const follows = await prisma.follow.findMany({
      where: { followerId: session.user.id },
      select: { followingId: true },
    })
    const ids = follows.map((f) => f.followingId)
    whereClause = { authorId: { in: ids } }
  }

  const posts = await prisma.post.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      ...postSelect,
      ...(session?.user?.id
        ? { likes: { where: { userId: session.user.id }, select: { id: true } } }
        : {}),
    },
  })

  const hasMore = posts.length > take
  const data = posts.slice(0, take).map((p) => ({
    ...p,
    likedByMe: session?.user?.id ? ((p as { likes?: { id: string }[] }).likes?.length ?? 0) > 0 : false,
    likes: undefined,
  }))

  return NextResponse.json({ posts: data, nextCursor: hasMore ? data[data.length - 1].id : null })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { content } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })
  if (content.length > 500) return NextResponse.json({ error: 'Too long' }, { status: 400 })

  const post = await prisma.post.create({
    data: { content: content.trim(), authorId: session.user.id },
    select: {
      ...postSelect,
      likes: { where: { userId: session.user.id }, select: { id: true } },
    },
  })

  return NextResponse.json({ ...post, likedByMe: false, likes: undefined }, { status: 201 })
}
