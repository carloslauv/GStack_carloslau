import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { db, jobs } from '@/lib/db'
import { eq, and } from 'drizzle-orm'
import { normalizeUrl } from '@/lib/utils'

const STAGE_MAP: Record<string, string> = {
  saved: 'saved',
  applied: 'applied',
  interviewing: 'interviewing',
  interview: 'interviewing',
  negotiating: 'negotiating',
  offer: 'offer',
  rejected: 'rejected',
  closed: 'closed',
  declined: 'rejected',
  withdrawn: 'closed',
}

const SOURCE_MAP: Record<string, string> = {
  referral: 'referral',
  'self-applied': 'self-applied',
  'self applied': 'self-applied',
  'job-board': 'job-board',
  'job board': 'job-board',
  linkedin: 'job-board',
  recruiter: 'recruiter',
  manual: 'manual',
}

function parseCSV(csv: string): Record<string, string>[] {
  const lines = csv.trim().split('\n').filter(Boolean)
  if (lines.length < 2) return []

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/['"]/g, ''))
  return lines.slice(1).map((line) => {
    const values = line.split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''))
    return Object.fromEntries(headers.map((h, i) => [h, values[i] ?? '']))
  })
}

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { csv } = await req.json()
  if (!csv) return NextResponse.json({ error: 'csv is required' }, { status: 400 })

  const rows = parseCSV(csv)
  let imported = 0
  const errors: string[] = []

  for (const row of rows) {
    const companyName = row['company'] ?? row['company name'] ?? ''
    const title = row['role'] ?? row['title'] ?? row['job title'] ?? row['position'] ?? ''
    if (!companyName || !title) {
      errors.push(`Skipped row: missing company or role (${JSON.stringify(row)})`)
      continue
    }

    const rawStage = (row['status'] ?? row['stage'] ?? '').toLowerCase().trim()
    const stage = (STAGE_MAP[rawStage] ?? 'saved') as 'saved' | 'applied' | 'interviewing' | 'negotiating' | 'offer' | 'rejected' | 'closed'

    const rawSource = (row['source'] ?? '').toLowerCase().trim()
    const source = (SOURCE_MAP[rawSource] ?? 'unknown') as 'referral' | 'self-applied' | 'job-board' | 'recruiter' | 'manual' | 'unknown'

    const rawUrl = row['url'] ?? row['link'] ?? ''
    const canonicalUrl = rawUrl ? normalizeUrl(rawUrl) : null

    // Skip duplicates by URL
    if (canonicalUrl) {
      const existing = await db.query.jobs.findFirst({
        where: and(eq(jobs.clerkUserId, userId), eq(jobs.canonicalUrl, canonicalUrl)),
        columns: { id: true },
      })
      if (existing) continue
    }

    const compensationMin = Number(row['compmin'] ?? row['comp min'] ?? row['salary min'] ?? 0) || undefined
    const compensationMax = Number(row['compmax'] ?? row['comp max'] ?? row['salary max'] ?? 0) || undefined

    await db.insert(jobs).values({
      clerkUserId: userId,
      title,
      companyName,
      location: row['location'] ?? null,
      compensationMin,
      compensationMax,
      canonicalUrl,
      source,
      stage,
      notes: row['notes'] ?? null,
    })
    imported++
  }

  return NextResponse.json({ imported, errors })
}
