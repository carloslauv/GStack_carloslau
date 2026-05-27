import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, userProfiles } from '@/lib/db'
import { eq } from 'drizzle-orm'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const profile = await db.query.userProfiles.findFirst({
    where: eq(userProfiles.clerkUserId, userId),
  })

  return NextResponse.json({ profile: profile ?? null })
}

export async function PUT(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const {
    resumeText, contextText, targetRoles, preferredCompanies, preferredSectors,
    constraints, location, compensationMin, compensationMax, strengths,
  } = body

  const existing = await db.query.userProfiles.findFirst({
    where: eq(userProfiles.clerkUserId, userId),
    columns: { id: true },
  })

  const values = {
    clerkUserId: userId,
    resumeText,
    contextText,
    targetRoles,
    preferredCompanies,
    preferredSectors,
    constraints,
    location,
    compensationMin,
    compensationMax,
    strengths,
    updatedAt: new Date(),
  }

  if (existing) {
    const [profile] = await db.update(userProfiles).set(values).where(eq(userProfiles.clerkUserId, userId)).returning()
    return NextResponse.json({ profile })
  } else {
    const [profile] = await db.insert(userProfiles).values(values).returning()
    return NextResponse.json({ profile }, { status: 201 })
  }
}
