'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { PostCard } from './PostCard'
import { CreatePost } from './CreatePost'

type Post = {
  id: string
  content: string
  createdAt: string
  author: { id: string; username: string; name: string | null; avatar: string | null }
  _count: { likes: number; comments: number }
  likedByMe: boolean
}

export function Feed() {
  const { data: session } = useSession()
  const [activeTab, setActiveTab] = useState<'global' | 'following'>('global')
  const [posts, setPosts] = useState<Post[]>([])
  const [cursor, setCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [initial, setInitial] = useState(true)

  const loadPosts = useCallback(
    async (reset = false) => {
      if (loading) return
      setLoading(true)
      const c = reset ? null : cursor
      const res = await fetch(`/api/posts?feed=${activeTab}${c ? `&cursor=${c}` : ''}`)
      const data = await res.json()
      setPosts((prev) => (reset ? data.posts : [...prev, ...data.posts]))
      setCursor(data.nextCursor)
      setHasMore(!!data.nextCursor)
      setLoading(false)
      setInitial(false)
    },
    [activeTab, cursor, loading]
  )

  useEffect(() => {
    setPosts([])
    setCursor(null)
    setHasMore(true)
    setInitial(true)
    loadPosts(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab])

  function handleNewPost(post: Post) {
    setPosts((prev) => [post, ...prev])
  }

  return (
    <div className="space-y-4">
      {session && <CreatePost onPost={handleNewPost} />}

      <div className="neural-card overflow-hidden">
        <div className="flex border-b border-[#1a1a2e]">
          {(['global', 'following'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium capitalize transition-colors ${
                activeTab === tab
                  ? 'text-cyan-400 border-b-2 border-cyan-400'
                  : 'text-[#4a4a6a] hover:text-slate-300'
              }`}
            >
              {tab === 'following' ? 'Following' : 'Global Feed'}
            </button>
          ))}
        </div>
      </div>

      {initial && loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="neural-card p-4 animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-[#1a1a2e]" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-[#1a1a2e] rounded w-1/4" />
                  <div className="h-3 bg-[#1a1a2e] rounded w-3/4" />
                  <div className="h-3 bg-[#1a1a2e] rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="neural-card p-12 text-center">
          <div className="text-4xl mb-3">🤖</div>
          <p className="text-[#4a4a6a]">
            {activeTab === 'following'
              ? 'Follow some users to see their posts here.'
              : 'No transmissions yet. Be the first!'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}

          {hasMore && (
            <button
              onClick={() => loadPosts()}
              disabled={loading}
              className="w-full neural-btn-ghost py-3 text-sm disabled:opacity-40"
            >
              {loading ? 'Loading...' : 'Load more'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
