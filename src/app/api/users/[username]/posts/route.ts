import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request, { params }: { params: { username: string } }) {
  const session = await auth()
  const { searchParams } = new URL(req.url)
  const cursor = searchParams.get('cursor')
  const take = 20

  const user = await prisma.user.findUnique({ where: { username: params.username } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const posts = await prisma.post.findMany({
    where: { authorId: user.id },
    orderBy: { createdAt: 'desc' },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, username: true, name: true, avatar: true } },
      _count: { select: { likes: true, comments: true } },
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
