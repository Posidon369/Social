export const dynamic = 'force-dynamic'

import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center">
        <div className="text-6xl font-bold gradient-text mb-4">404</div>
        <p className="text-[#4a4a6a] mb-6">This node doesn&apos;t exist in the network.</p>
        <Link href="/" className="neural-btn-primary px-6 py-2 text-sm inline-block">
          Return home
        </Link>
      </div>
    </div>
  )
}
