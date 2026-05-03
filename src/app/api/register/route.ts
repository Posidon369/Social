import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request) {
  const { username, email, password, name } = await req.json()

  if (!username || !email || !password) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  if (password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
  }

  const exists = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  })
  if (exists) {
    return NextResponse.json({ error: 'Email or username already taken' }, { status: 409 })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({
    data: {
      username: username.toLowerCase().replace(/[^a-z0-9_]/g, ''),
      email,
      password: hashed,
      name: name || username,
      avatar: `https://api.dicebear.com/8.x/bottts/svg?seed=${username}`,
    },
  })

  return NextResponse.json({ id: user.id, username: user.username }, { status: 201 })
}
