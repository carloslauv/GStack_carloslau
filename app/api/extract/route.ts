import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'
import { extractJobFromText } from '@/lib/ai/extraction'

export async function POST(req: Request) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { text } = await req.json()
  if (!text) return NextResponse.json({ error: 'text is required' }, { status: 400 })

  const job = await extractJobFromText(text)
  return NextResponse.json({ job })
}
