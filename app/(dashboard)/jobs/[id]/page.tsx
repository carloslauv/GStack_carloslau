import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { jobs, aiRankings, contactJobLinks, contacts } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'
import { notFound } from 'next/navigation'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { formatCompensation } from '@/lib/utils'
import { ContactCard } from '@/components/contacts/contact-card'
import { ExternalLink, MapPin, DollarSign } from 'lucide-react'
import { RankButton } from './rank-button'

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return null
  const { id } = await params

  const job = await db.query.jobs.findFirst({
    where: and(eq(jobs.id, id), eq(jobs.clerkUserId, userId)),
  })
  if (!job) notFound()

  const [ranking, linkedContacts] = await Promise.all([
    db.query.aiRankings.findFirst({ where: eq(aiRankings.jobId, id) }),
    db
      .select({ contact: contacts })
      .from(contactJobLinks)
      .innerJoin(contacts, eq(contactJobLinks.contactId, contacts.id))
      .where(eq(contactJobLinks.jobId, id)),
  ])

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">{job.title}</h1>
          <p className="mt-1 text-lg text-zinc-500">{job.companyName}</p>
        </div>
        <div className="flex items-center gap-2">
          {ranking?.tier && (
            <Badge>{`Tier ${ranking.tier}`}</Badge>
          )}
          <Badge variant="outline" className="capitalize">
            {job.stage}
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 text-sm text-zinc-500">
        {job.location && (
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4" />
            {job.location}
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <DollarSign className="h-4 w-4" />
          {formatCompensation(job.compensationMin, job.compensationMax, job.compensationNotes)}
        </span>
        {job.canonicalUrl && (
          <a
            href={job.canonicalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-zinc-900"
          >
            <ExternalLink className="h-4 w-4" />
            View original posting
          </a>
        )}
      </div>

      <Separator />

      {/* AI Ranking */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-zinc-900">AI Ranking</h2>
          <RankButton jobId={id} hasRanking={!!ranking} />
        </div>
        {ranking ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-zinc-900">{ranking.score?.toFixed(0)}</p>
                <p className="text-xs text-zinc-500">Score</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-zinc-900">{ranking.tier}</p>
                <p className="text-xs text-zinc-500">Tier</p>
              </div>
              <div className="text-center">
                <p className="text-3xl font-bold text-zinc-900">{((ranking.confidence ?? 0) * 100).toFixed(0)}%</p>
                <p className="text-xs text-zinc-500">Confidence</p>
              </div>
            </div>
            <p className="text-sm text-zinc-700">{ranking.rationale}</p>
            {ranking.risks && ranking.risks.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-1.5">Risks</p>
                <ul className="space-y-1">
                  {ranking.risks.map((r, i) => (
                    <li key={i} className="text-sm text-zinc-600 flex gap-2">
                      <span className="text-red-400 shrink-0">·</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ranking.missingInfo && ranking.missingInfo.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-1.5">Missing info</p>
                <ul className="space-y-1">
                  {ranking.missingInfo.map((m, i) => (
                    <li key={i} className="text-sm text-zinc-600 flex gap-2">
                      <span className="text-yellow-400 shrink-0">·</span>
                      {m}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ranking.suggestedNextAction && (
              <div className="rounded-lg bg-zinc-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400 mb-1">Next step</p>
                <p className="text-sm font-medium text-zinc-800">{ranking.suggestedNextAction}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-200 bg-white p-8 text-center">
            <p className="text-sm text-zinc-500 mb-3">No ranking yet. Click "Rank with AI" to score this role.</p>
          </div>
        )}
      </div>

      <Separator />

      {/* Referral contacts */}
      <div>
        <h2 className="font-semibold text-zinc-900 mb-3">Referral contacts ({linkedContacts.length})</h2>
        {linkedContacts.length === 0 ? (
          <p className="text-sm text-zinc-500">
            No contacts linked.{' '}
            <a href="/contacts" className="text-zinc-900 underline">
              Add contacts
            </a>{' '}
            and link them to this job.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {linkedContacts.map(({ contact }) => (
              <ContactCard key={contact.id} contact={contact} />
            ))}
          </div>
        )}
      </div>

      {/* Description */}
      {job.description && (
        <>
          <Separator />
          <div>
            <h2 className="font-semibold text-zinc-900 mb-3">Job description</h2>
            <div className="rounded-xl border border-zinc-200 bg-white p-5">
              <p className="text-sm text-zinc-600 whitespace-pre-wrap">{job.description}</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
