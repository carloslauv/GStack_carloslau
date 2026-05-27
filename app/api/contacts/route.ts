import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, contacts } from '@/lib/db'
import { eq, desc } from 'drizzle-orm'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const all = await db.query.contacts.findMany({
    where: eq(contacts.clerkUserId, userId),
    orderBy: [desc(contacts.createdAt)],
  })

  return NextResponse.json({ contacts: all })
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const {
    name, linkedinUrl, linkedinSnippet, currentCompany, currentTitle,
    relationshipStrength, outreachStatus, notes,
  } = body

  if (!name) return NextResponse.json({ error: 'name is required' }, { status: 400 })

  const [contact] = await db
    .insert(contacts)
    .values({
      clerkUserId: userId,
      name,
      linkedinUrl,
      linkedinSnippet,
      currentCompany,
      currentTitle,
      relationshipStrength: relationshipStrength ?? 'cold',
      outreachStatus: outreachStatus ?? 'not-started',
      notes,
    })
    .returning()

  return NextResponse.json({ contact }, { status: 201 })
}
