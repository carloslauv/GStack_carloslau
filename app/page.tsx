import Link from 'next/link'
import { currentUser } from '@clerk/nextjs/server'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Briefcase, Brain, Users, BarChart3 } from 'lucide-react'

const features = [
  {
    icon: Briefcase,
    title: 'Paste & capture',
    description: 'Paste one or many job URLs. We extract title, company, comp, and description automatically.',
  },
  {
    icon: Brain,
    title: 'AI ranking',
    description: 'Claude scores every role against your profile — with rationale, risks, and a concrete next step.',
  },
  {
    icon: Users,
    title: 'Referral map',
    description: 'Add contacts, link them to companies and jobs. Referral availability boosts ranking score.',
  },
  {
    icon: BarChart3,
    title: 'Pipeline view',
    description: 'Track every application from saved → offer. Filter by stage, source, or AI tier.',
  },
]

export default async function LandingPage() {
  const user = await currentUser()

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <span className="font-semibold text-zinc-900">JobTracker</span>
          <div className="flex items-center gap-3">
            {user ? (
              <Button asChild>
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/sign-in">Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/sign-up">Get started</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white py-24 text-center">
        <div className="mx-auto max-w-3xl px-6">
          <Badge variant="secondary" className="mb-4">
            Private beta
          </Badge>
          <h1 className="text-5xl font-bold tracking-tight text-zinc-900">
            Your job search,
            <br />
            <span className="text-zinc-500">intelligently ranked.</span>
          </h1>
          <p className="mt-6 text-lg text-zinc-500">
            Built for ex-founders and operators. Capture jobs, get AI rankings based on your real profile, and
            map your referral network — all in one place.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            {user ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">Open dashboard</Link>
              </Button>
            ) : (
              <>
                <Button size="lg" asChild>
                  <Link href="/sign-up">Start for free</Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link href="/sign-in">Sign in</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="rounded-xl border border-zinc-200 bg-white p-6">
                <Icon className="mb-3 h-6 w-6 text-zinc-700" />
                <h3 className="font-semibold text-zinc-900">{title}</h3>
                <p className="mt-1.5 text-sm text-zinc-500">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-zinc-900 py-20 text-center text-white">
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-3xl font-bold">Ready to find your next role?</h2>
          <p className="mt-3 text-zinc-400">Set up your profile once. Let AI do the ranking.</p>
          <div className="mt-6">
            <Button
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-zinc-900"
              asChild
            >
              <Link href={user ? '/dashboard' : '/sign-up'}>{user ? 'Go to dashboard' : 'Get early access'}</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
