import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, jobs, aiRankings, userProfiles, contacts, contactJobLinks } from '@/lib/db'
import { eq, and } from 'drizzle-orm'
import { rankJob } from '@/lib/ai/ranking'

export async function POST(_req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { jobId } = await params

  const [job, profile, linkedContacts] = await Promise.all([
    db.query.jobs.findFirst({ where: and(eq(jobs.id, jobId), eq(jobs.clerkUserId, userId)) }),
    db.query.userProfiles.findFirst({ where: eq(userProfiles.clerkUserId, userId) }),
    db.select({ id: contactJobLinks.id }).from(contactJobLinks).where(eq(contactJobLinks.jobId, jobId)),
  ])

  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  if (!profile) return NextResponse.json({ error: 'Profile not set up. Please complete your profile first.' }, { status: 400 })

  const hasReferral = linkedContacts.length > 0

  const result = await rankJob(
    {
      title: job.title,
      companyName: job.companyName,
      location: job.location,
      description: job.description,
      compensationMin: job.compensationMin,
      compensationMax: job.compensationMax,
      compensationNotes: job.compensationNotes,
    },
    {
      resumeText: profile.resumeText,
      contextText: profile.contextText,
      targetRoles: profile.targetRoles,
      preferredCompanies: profile.preferredCompanies,
      preferredSectors: profile.preferredSectors,
      constraints: profile.constraints,
      location: profile.location,
      compensationMin: profile.compensationMin,
      compensationMax: profile.compensationMax,
      strengths: profile.strengths,
    },
    hasReferral,
  )

  // Upsert ranking
  const existing = await db.query.aiRankings.findFirst({ where: eq(aiRankings.jobId, jobId), columns: { id: true } })

  const rankingValues = {
    jobId,
    clerkUserId: userId,
    score: result.score,
    tier: result.tier,
    confidence: result.confidence,
    rationale: result.rationale,
    risks: result.risks,
    missingInfo: result.missingInfo,
    suggestedNextAction: result.suggestedNextAction,
    referralAvailable: hasReferral ? 1 : 0,
    model: result.model,
  }

  let ranking
  if (existing) {
    ;[ranking] = await db.update(aiRankings).set(rankingValues).where(eq(aiRankings.id, existing.id)).returning()
  } else {
    ;[ranking] = await db.insert(aiRankings).values(rankingValues).returning()
  }

  return NextResponse.json({ ranking })
}

export async function GET(_req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { jobId } = await params

  const ranking = await db.query.aiRankings.findFirst({ where: eq(aiRankings.jobId, jobId) })
  return NextResponse.json({ ranking: ranking ?? null })
}
