import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, contacts, contactJobLinks } from '@/lib/db'
import { eq, and } from 'drizzle-orm'

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const body = await req.json()
  const allowed = ['name', 'linkedinUrl', 'linkedinSnippet', 'currentCompany', 'currentTitle', 'relationshipStrength', 'outreachStatus', 'notes']
  const updates: Record<string, unknown> = { updatedAt: new Date() }
  for (const key of allowed) {
    if (key in body) updates[key] = body[key]
  }

  const [contact] = await db
    .update(contacts)
    .set(updates)
    .where(and(eq(contacts.id, id), eq(contacts.clerkUserId, userId)))
    .returning()

  if (!contact) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ contact })
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  await db.delete(contacts).where(and(eq(contacts.id, id), eq(contacts.clerkUserId, userId)))
  return NextResponse.json({ ok: true })
}

// Link/unlink a contact to a job
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params

  const body = await req.json()
  const { jobId, action, notes } = body

  if (!jobId) return NextResponse.json({ error: 'jobId is required' }, { status: 400 })

  if (action === 'unlink') {
    await db.delete(contactJobLinks).where(and(eq(contactJobLinks.contactId, id), eq(contactJobLinks.jobId, jobId)))
    return NextResponse.json({ ok: true })
  }

  const [link] = await db.insert(contactJobLinks).values({ contactId: id, jobId, notes }).onConflictDoNothing().returning()
  return NextResponse.json({ link }, { status: 201 })
}
