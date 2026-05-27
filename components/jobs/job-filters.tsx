'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { X } from 'lucide-react'

const STAGES = ['saved', 'applied', 'interviewing', 'negotiating', 'offer', 'rejected', 'closed']
const SOURCES = ['referral', 'self-applied', 'job-board', 'recruiter', 'manual', 'unknown']
const TIERS = ['A', 'B', 'C', 'D']

export function JobFilters() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const stage = searchParams.get('stage') ?? ''
  const source = searchParams.get('source') ?? ''
  const tier = searchParams.get('tier') ?? ''

  const setFilter = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      router.push(`/jobs?${params.toString()}`)
    },
    [router, searchParams],
  )

  const clearAll = () => router.push('/jobs')
  const hasFilters = stage || source || tier

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={stage} onValueChange={(v) => setFilter('stage', v === 'all' ? '' : v)}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Stage" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All stages</SelectItem>
          {STAGES.map((s) => (
            <SelectItem key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={source} onValueChange={(v) => setFilter('source', v === 'all' ? '' : v)}>
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Source" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All sources</SelectItem>
          {SOURCES.map((s) => (
            <SelectItem key={s} value={s}>
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={tier} onValueChange={(v) => setFilter('tier', v === 'all' ? '' : v)}>
        <SelectTrigger className="w-32">
          <SelectValue placeholder="Tier" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All tiers</SelectItem>
          {TIERS.map((t) => (
            <SelectItem key={t} value={t}>
              Tier {t}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-9">
          <X className="h-3.5 w-3.5 mr-1" />
          Clear
        </Button>
      )}
    </div>
  )
}
