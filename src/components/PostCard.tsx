'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { useSession } from 'next-auth/react'

type Author = { id: string; username: string; name: string | null; avatar: string | null }
type Post = {
  id: string
  content: string
  createdAt: string
  author: Author
  _count: { likes: number; comments: number }
  likedByMe: boolean
}

export function PostCard({ post: initial }: { post: Post }) {
  const { data: session } = useSession()
  const [post, setPost] = useState(initial)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<
    { id: string; content: string; createdAt: string; author: Author }[]
  >([])
  const [commentText, setCommentText] = useState('')
  const [loadingComments, setLoadingComments] = useState(false)

  async function toggleLike() {
    if (!session) return
    const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
    const data = await res.json()
    setPost((p) => ({ ...p, likedByMe: data.liked, _count: { ...p._count, likes: data.count } }))
  }

  async function loadComments() {
    if (loadingComments) return
    setLoadingComments(true)
    const res = await fetch(`/api/posts/${post.id}/comments`)
    const data = await res.json()
    setComments(data)
    setLoadingComments(false)
  }

  function toggleComments() {
    if (!showComments && comments.length === 0) loadComments()
    setShowComments((v) => !v)
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault()
    if (!commentText.trim() || !session) return
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: commentText }),
    })
    const newComment = await res.json()
    setComments((c) => [...c, newComment])
    setPost((p) => ({ ...p, _count: { ...p._count, comments: p._count.comments + 1 } }))
    setCommentText('')
  }

  const ago = formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })

  return (
    <article className="neural-card p-4 hover:border-[#2a2a4e] transition-colors">
      <div className="flex gap-3">
        <Link href={`/profile/${post.author.username}`} className="flex-shrink-0">
          {post.author.avatar ? (
            <Image
              src={post.author.avatar}
              alt={post.author.username}
              width={40}
              height={40}
              className="rounded-full border border-[#1a1a2e]"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-sm font-bold text-black">
              {post.author.username[0].toUpperCase()}
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <Link
              href={`/profile/${post.author.username}`}
              className="font-semibold text-white hover:text-cyan-400 transition-colors"
            >
              {post.author.name || post.author.username}
            </Link>
            <span className="text-[#4a4a6a] text-sm">@{post.author.username}</span>
            <span className="text-[#4a4a6a] text-xs ml-auto">{ago}</span>
          </div>

          <p className="mt-1.5 text-slate-200 whitespace-pre-wrap break-words leading-relaxed">
            {post.content}
          </p>

          <div className="flex items-center gap-4 mt-3">
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 text-sm transition-colors ${
                post.likedByMe ? 'text-cyan-400' : 'text-[#4a4a6a] hover:text-cyan-400'
              } ${!session ? 'opacity-50 cursor-not-allowed' : ''}`}
              disabled={!session}
            >
              <span className="text-base">{post.likedByMe ? '⚡' : '⚡'}</span>
              <span className={post.likedByMe ? 'text-cyan-400' : ''}>{post._count.likes}</span>
            </button>

            <button
              onClick={toggleComments}
              className="flex items-center gap-1.5 text-sm text-[#4a4a6a] hover:text-purple-400 transition-colors"
            >
              <span className="text-base">💬</span>
              <span>{post._count.comments}</span>
            </button>
          </div>

          {showComments && (
            <div className="mt-3 space-y-3">
              <div className="border-t border-[#1a1a2e] pt-3 space-y-3">
                {loadingComments && (
                  <p className="text-sm text-[#4a4a6a] text-center py-2">Loading...</p>
                )}
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-2">
                    <Link href={`/profile/${c.author.username}`} className="flex-shrink-0">
                      {c.author.avatar ? (
                        <Image
                          src={c.author.avatar}
                          alt={c.author.username}
                          width={28}
                          height={28}
                          className="rounded-full border border-[#1a1a2e]"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-black">
                          {c.author.username[0].toUpperCase()}
                        </div>
                      )}
                    </Link>
                    <div className="flex-1 bg-[#0a0a18] rounded-lg px-3 py-2">
                      <div className="flex items-baseline gap-2">
                        <Link
                          href={`/profile/${c.author.username}`}
                          className="text-xs font-semibold text-slate-300 hover:text-cyan-400"
                        >
                          @{c.author.username}
                        </Link>
                        <span className="text-xs text-[#4a4a6a]">
                          {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-300 mt-0.5">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>

              {session && (
                <form onSubmit={submitComment} className="flex gap-2">
                  <input
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add a comment..."
                    maxLength={300}
                    className="neural-input flex-1 px-3 py-1.5 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!commentText.trim()}
                    className="neural-btn-primary px-3 py-1.5 text-sm disabled:opacity-40"
                  >
                    Reply
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
