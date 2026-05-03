import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const existing = await prisma.like.findUnique({
    where: { postId_userId: { postId: params.id, userId: session.user.id } },
  })

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } })
    const count = await prisma.like.count({ where: { postId: params.id } })
    return NextResponse.json({ liked: false, count })
  }

  await prisma.like.create({ data: { postId: params.id, userId: session.user.id } })
  const count = await prisma.like.count({ where: { postId: params.id } })
  return NextResponse.json({ liked: true, count })
}
