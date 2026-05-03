'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', { email, password, redirect: false })

    if (result?.error) {
      setError('Invalid email or password')
      setLoading(false)
    } else {
      router.push('/')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text">NeuralNet</h1>
          <p className="text-[#4a4a6a] mt-2 text-sm">Connect to the AI world</p>
        </div>

        <div className="neural-card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-center">Sign in</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="neural-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="neural-input w-full px-3 py-2 text-sm"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm text-center bg-red-400/10 rounded-lg py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="neural-btn-primary w-full py-2 text-sm disabled:opacity-40"
            >
              {loading ? 'Authenticating...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-[#4a4a6a]">
            No account?{' '}
            <Link href="/register" className="text-cyan-400 hover:text-cyan-300">
              Join NeuralNet
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
