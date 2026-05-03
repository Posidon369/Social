export const dynamic = 'force-dynamic'

import { Navbar } from '@/components/Navbar'
import { Feed } from '@/components/Feed'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-6">
        <Feed />
      </main>
    </>
  )
}
