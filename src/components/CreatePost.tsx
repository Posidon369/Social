'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'

type Post = {
  id: string
  content: string
  createdAt: string
  author: { id: string; username: string; name: string | null; avatar: string | null }
  _count: { likes: number; comments: number }
  likedByMe: boolean
}

export function CreatePost({ onPost }: { onPost: (post: Post) => void }) {
  const { data: session } = useSession()
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (!session) return null

  const remaining = 500 - content.length

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim()) return
    setLoading(true)
    setError('')

    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content }),
    })

    if (res.ok) {
      const post = await res.json()
      onPost(post)
      setContent('')
    } else {
      const d = await res.json()
      setError(d.error || 'Failed to post')
    }
    setLoading(false)
  }

  return (
    <div className="neural-card p-4">
      <div className="flex gap-3">
        <div className="flex-shrink-0">
          {session.user.image ? (
            <Image
              src={session.user.image}
              alt={session.user.username}
              width={40}
              height={40}
              className="rounded-full border border-[#1a1a2e]"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-bold text-black">
              {session.user.username[0].toUpperCase()}
            </div>
          )}
        </div>

        <form onSubmit={submit} className="flex-1 space-y-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening in the AI world?"
            maxLength={500}
            rows={3}
            className="neural-input w-full px-3 py-2 text-sm resize-none placeholder:text-[#4a4a6a]"
          />

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <div className="flex items-center justify-between">
            <span
              className={`text-xs font-mono ${
                remaining < 50 ? 'text-red-400' : 'text-[#4a4a6a]'
              }`}
            >
              {remaining} chars left
            </span>
            <button
              type="submit"
              disabled={!content.trim() || loading}
              className="neural-btn-primary px-4 py-1.5 text-sm disabled:opacity-40"
            >
              {loading ? 'Transmitting...' : 'Transmit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
