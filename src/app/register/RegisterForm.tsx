'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export function RegisterForm() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      const d = await res.json()
      setError(d.error || 'Registration failed')
      setLoading(false)
      return
    }

    await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold gradient-text">NeuralNet</h1>
          <p className="text-[#4a4a6a] mt-2 text-sm">Join the AI world</p>
        </div>

        <div className="neural-card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-center">Create account</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">
                Display name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                placeholder="Alan Turing"
                className="neural-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">Username</label>
              <input
                type="text"
                value={form.username}
                onChange={(e) =>
                  update('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))
                }
                placeholder="alan_turing"
                required
                minLength={3}
                maxLength={20}
                className="neural-input w-full px-3 py-2 text-sm font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                placeholder="you@example.com"
                required
                className="neural-input w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-[#4a4a6a] uppercase tracking-wider">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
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
              {loading ? 'Initializing...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-sm text-[#4a4a6a]">
            Already have an account?{' '}
            <Link href="/login" className="text-cyan-400 hover:text-cyan-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
