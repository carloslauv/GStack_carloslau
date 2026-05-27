'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Loader2, Sparkles } from 'lucide-react'

export function RankButton({ jobId, hasRanking }: { jobId: string; hasRanking: boolean }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleRank() {
    setLoading(true)
    await fetch(`/api/rankings/${jobId}`, { method: 'POST' })
    setLoading(false)
    router.refresh()
  }

  return (
    <Button size="sm" variant={hasRanking ? 'outline' : 'default'} onClick={handleRank} disabled={loading}>
      {loading ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 mr-1" />}
      {hasRanking ? 'Re-rank' : 'Rank with AI'}
    </Button>
  )
}
