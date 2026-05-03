'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import { formatDistanceToNow } from 'date-fns'
import { Navbar } from '@/components/Navbar'
import { PostCard } from '@/components/PostCard'

type User = {
  id: string
  username: string
  name: string | null
  bio: string | null
  avatar: string | null
  createdAt: string
  followedByMe: boolean
  _count: { posts: number; followers: number; following: number }
}

type Post = {
  id: string
  content: string
  createdAt: string
  author: { id: string; username: string; name: string | null; avatar: string | null }
  _count: { likes: number; comments: number }
  likedByMe: boolean
}

export default function ProfilePage() {
  const params = useParams()
  const username = (params?.username as string) ?? ''
  const { data: session } = useSession()

  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [followLoading, setFollowLoading] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', bio: '' })
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/users/${username}`)
      .then((r) => {
        if (r.status === 404) { setNotFound(true); return null }
        return r.json()
      })
      .then((data) => {
        if (data) {
          setUser(data)
          setEditForm({ name: data.name || '', bio: data.bio || '' })
        }
        setLoading(false)
      })
  }, [username])

  const loadPosts = useCallback(async (reset = false) => {
    const c = reset ? null : cursor
    const res = await fetch(`/api/users/${username}/posts${c ? `?cursor=${c}` : ''}`)
    const data = await res.json()
    setPosts((prev) => (reset ? data.posts : [...prev, ...data.posts]))
    setCursor(data.nextCursor)
    setHasMore(!!data.nextCursor)
  }, [username, cursor])

  useEffect(() => {
    if (!loading && !notFound) loadPosts(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, notFound])

  async function toggleFollow() {
    if (!session || !user) return
    setFollowLoading(true)
    const res = await fetch(`/api/users/${username}/follow`, { method: 'POST' })
    const data = await res.json()
    setUser((u) =>
      u ? { ...u, followedByMe: data.following, _count: { ...u._count, followers: data.followerCount } } : u
    )
    setFollowLoading(false)
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault()
    const res = await fetch(`/api/users/${username}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm),
    })
    const data = await res.json()
    setUser((u) => (u ? { ...u, name: data.name, bio: data.bio } : u))
    setEditMode(false)
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-6">
          <div className="neural-card p-6 animate-pulse space-y-4">
            <div className="flex gap-4">
              <div className="w-20 h-20 rounded-full bg-[#1a1a2e]" />
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-[#1a1a2e] rounded w-1/3" />
                <div className="h-3 bg-[#1a1a2e] rounded w-1/4" />
              </div>
            </div>
          </div>
        </main>
      </>
    )
  }

  if (notFound || !user) {
    return (
      <>
        <Navbar />
        <main className="mx-auto max-w-2xl px-4 py-6">
          <div className="neural-card p-12 text-center">
            <div className="text-4xl mb-3">🤖</div>
            <p className="text-[#4a4a6a]">User not found.</p>
          </div>
        </main>
      </>
    )
  }

  const isOwn = session?.user?.id === user.id

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-6 space-y-4">
        <div className="neural-card p-6">
          <div className="flex items-start gap-4">
            {user.avatar ? (
              <Image
                src={user.avatar}
                alt={user.username}
                width={80}
                height={80}
                className="rounded-full border-2 border-[#1a1a2e]"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-2xl font-bold text-black flex-shrink-0">
                {user.username[0].toUpperCase()}
              </div>
            )}

            <div className="flex-1 min-w-0">
              {editMode ? (
                <form onSubmit={saveEdit} className="space-y-2">
                  <input
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Display name"
                    className="neural-input w-full px-3 py-1.5 text-sm"
                  />
                  <textarea
                    value={editForm.bio}
                    onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))}
                    placeholder="Bio"
                    rows={2}
                    maxLength={200}
                    className="neural-input w-full px-3 py-1.5 text-sm resize-none"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="neural-btn-primary px-3 py-1.5 text-sm">
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="neural-btn-ghost px-3 py-1.5 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="text-xl font-bold text-white">{user.name || user.username}</h1>
                  <p className="text-[#4a4a6a] text-sm font-mono">@{user.username}</p>
                  {user.bio && <p className="text-slate-300 text-sm mt-2">{user.bio}</p>}
                  <p className="text-[#4a4a6a] text-xs mt-2">
                    Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
                  </p>
                </>
              )}
            </div>

            <div className="flex-shrink-0">
              {isOwn ? (
                <button
                  onClick={() => setEditMode(true)}
                  className="neural-btn-ghost px-3 py-1.5 text-sm"
                >
                  Edit
                </button>
              ) : session ? (
                <button
                  onClick={toggleFollow}
                  disabled={followLoading}
                  className={`px-4 py-1.5 text-sm rounded-lg font-medium transition-all disabled:opacity-40 ${
                    user.followedByMe
                      ? 'neural-btn-ghost border-cyan-500/50 text-cyan-400'
                      : 'neural-btn-primary'
                  }`}
                >
                  {followLoading ? '...' : user.followedByMe ? 'Following' : 'Follow'}
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex gap-6 mt-4 pt-4 border-t border-[#1a1a2e]">
            {[
              { label: 'Posts', value: user._count.posts },
              { label: 'Followers', value: user._count.followers },
              { label: 'Following', value: user._count.following },
            ].map(({ label, value }) => (
              <div key={label} className="text-center">
                <div className="text-lg font-bold text-white">{value}</div>
                <div className="text-xs text-[#4a4a6a]">{label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {posts.length === 0 ? (
            <div className="neural-card p-8 text-center">
              <p className="text-[#4a4a6a]">No transmissions yet.</p>
            </div>
          ) : (
            posts.map((post) => <PostCard key={post.id} post={post} />)
          )}
          {hasMore && (
            <button
              onClick={() => loadPosts()}
              className="w-full neural-btn-ghost py-3 text-sm"
            >
              Load more
            </button>
          )}
        </div>
      </main>
    </>
  )
}
