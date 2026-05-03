import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const comments = await prisma.comment.findMany({
    where: { postId: params.id },
    orderBy: { createdAt: 'asc' },
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, username: true, name: true, avatar: true } },
    },
  })
  return NextResponse.json(comments)
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { content } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })
  if (content.length > 300) return NextResponse.json({ error: 'Too long' }, { status: 400 })

  const comment = await prisma.comment.create({
    data: { content: content.trim(), postId: params.id, authorId: session.user.id },
    select: {
      id: true,
      content: true,
      createdAt: true,
      author: { select: { id: true, username: true, name: true, avatar: true } },
    },
  })

  return NextResponse.json(comment, { status: 201 })
}
