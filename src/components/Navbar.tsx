'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { useState } from 'react'
import Image from 'next/image'

export function Navbar() {
  const { data: session } = useSession()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="sticky top-0 z-50 border-b border-[#1a1a2e] bg-[#07070f]/80 backdrop-blur-md">
      <div className="mx-auto max-w-2xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl font-bold gradient-text tracking-tight">NeuralNet</span>
          <span className="text-xs text-cyan-400/60 font-mono hidden sm:block">// AI Social</span>
        </Link>

        <div className="flex items-center gap-3">
          {session ? (
            <>
              <Link
                href={`/profile/${session.user.username}`}
                className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              >
                {session.user.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.username}
                    width={32}
                    height={32}
                    className="rounded-full border border-[#1a1a2e]"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-black">
                    {session.user.username[0].toUpperCase()}
                  </div>
                )}
                <span className="text-sm text-slate-300 hidden sm:block">
                  @{session.user.username}
                </span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="neural-btn-ghost px-3 py-1.5 text-sm"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="neural-btn-ghost px-3 py-1.5 text-sm">
                Sign in
              </Link>
              <Link href="/register" className="neural-btn-primary px-3 py-1.5 text-sm">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
