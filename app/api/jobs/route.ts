import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, jobs, aiRankings } from '@/lib/db'
import { eq, and, desc } from 'drizzle-orm'
import { normalizeUrl } from '@/lib/utils'

export async function GET(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const stage = searchParams.get('stage')
  const source = searchParams.get('source')

  const where = [eq(jobs.clerkUserId, userId)]
  if (stage) where.push(eq(jobs.stage, stage as typeof jobs.stage._.data))
  if (source) where.push(eq(jobs.source, source as typeof jobs.source._.data))

  const allJobs = await db.query.jobs.findMany({
    where: and(...where),
    orderBy: [desc(jobs.createdAt)],
    with: { ranking: true },
  })

  const tier = searchParams.get('tier')
  const filtered = tier ? allJobs.filter((j) => j.ranking?.tier === tier) : allJobs

  return NextResponse.json({ jobs: filtered })
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { title, companyName, location, compensationMin, compensationMax, compensationNotes, description, canonicalUrl, source, stage, notes } = body

  if (!title || !companyName) {
    return NextResponse.json({ error: 'title and companyName are required' }, { status: 400 })
  }

  const normalizedUrl = canonicalUrl ? normalizeUrl(canonicalUrl) : null

  // Duplicate detection by URL
  if (normalizedUrl) {
    const existing = await db.query.jobs.findFirst({
      where: and(eq(jobs.clerkUserId, userId), eq(jobs.canonicalUrl, normalizedUrl)),
      columns: { id: true },
    })
    if (existing) {
      return NextResponse.json({ error: 'duplicate', existingId: existing.id }, { status: 409 })
    }
  }

  const [job] = await db
    .insert(jobs)
    .values({
      clerkUserId: userId,
      title,
      companyName,
      location,
      compensationMin,
      compensationMax,
      compensationNotes,
      description,
      canonicalUrl: normalizedUrl,
      source: source ?? 'unknown',
      stage: stage ?? 'saved',
      notes,
    })
    .returning()

  return NextResponse.json({ job }, { status: 201 })
}
