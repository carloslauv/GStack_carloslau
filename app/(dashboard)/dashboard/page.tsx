import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { jobs, aiRankings, contacts } from '@/lib/db/schema'
import { eq, desc, count } from 'drizzle-orm'
import { JobCard } from '@/components/jobs/job-card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function DashboardPage() {
  const { userId } = await auth()
  if (!userId) return null

  const [allJobs, allContacts] = await Promise.all([
    db.query.jobs.findMany({
      where: eq(jobs.clerkUserId, userId),
      orderBy: [desc(jobs.createdAt)],
      limit: 10,
      with: { ranking: true },
    }),
    db.query.contacts.findMany({
      where: eq(contacts.clerkUserId, userId),
      columns: { id: true },
    }),
  ])

  const stageBreakdown = allJobs.reduce(
    (acc, j) => {
      acc[j.stage] = (acc[j.stage] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  const topJobs = [...allJobs]
    .filter((j) => j.ranking)
    .sort((a, b) => (b.ranking?.score ?? 0) - (a.ranking?.score ?? 0))
    .slice(0, 5)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Dashboard</h1>
        <p className="mt-1 text-sm text-zinc-500">Your job search at a glance.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: 'Total jobs', value: allJobs.length },
          { label: 'Active', value: allJobs.filter((j) => !['rejected', 'closed'].includes(j.stage)).length },
          { label: 'Contacts', value: allContacts.length },
          { label: 'Ranked', value: allJobs.filter((j) => j.ranking).length },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-zinc-200 bg-white p-5">
            <p className="text-2xl font-bold text-zinc-900">{value}</p>
            <p className="text-sm text-zinc-500">{label}</p>
          </div>
        ))}
      </div>

      {/* Pipeline summary */}
      {Object.keys(stageBreakdown).length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">Pipeline</h2>
          <div className="flex flex-wrap gap-2">
            {Object.entries(stageBreakdown).map(([stage, cnt]) => (
              <Link
                key={stage}
                href={`/jobs?stage=${stage}`}
                className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-sm hover:bg-zinc-50"
              >
                <span className="capitalize">{stage}</span>
                <span className="font-semibold text-zinc-700">{cnt}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Top-ranked jobs */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-400">Apply next</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/jobs">View all</Link>
          </Button>
        </div>
        {topJobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-200 bg-white p-10 text-center">
            <p className="text-sm text-zinc-500">No ranked jobs yet.</p>
            <Button className="mt-3" asChild>
              <Link href="/jobs">Add jobs</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {topJobs.map((job) => (
              <JobCard key={job.id} job={job} ranking={job.ranking ?? null} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
