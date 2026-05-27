import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, jobs } from '@/lib/db'
import { eq, and } from 'drizzle-orm'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const job = await db.query.jobs.findFirst({
    where: and(eq(jobs.id, id), eq(jobs.clerkUserId, userId)),
    with: { ranking: true },
  })
  if (!job) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ job })
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const body = await req.json()
  const allowed = ['title', 'companyName', 'location', 'compensationMin', 'compensationMax', 'compensationNotes', 'description', 'canonicalUrl', 'source', 'stage', 'notes']
  const updates: Record<string, unknown> = { updatedAt: new Date() }
  for (const key of allowed) {
    if (key in body) updates[key] = body[key]
  }

  const [job] = await db
    .update(jobs)
    .set(updates)
    .where(and(eq(jobs.id, id), eq(jobs.clerkUserId, userId)))
    .returning()

  if (!job) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ job })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  await db.delete(jobs).where(and(eq(jobs.id, id), eq(jobs.clerkUserId, userId)))
  return NextResponse.json({ ok: true })
}
