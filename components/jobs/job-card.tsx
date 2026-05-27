'use client'

import Link from 'next/link'
import { MapPin, DollarSign, ExternalLink, Users } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatCompensation } from '@/lib/utils'
import type { Job, AiRanking } from '@/lib/db/schema'

const TIER_COLORS = {
  A: 'success',
  B: 'secondary',
  C: 'warning',
  D: 'destructive',
} as const

const STAGE_LABELS: Record<string, string> = {
  saved: 'Saved',
  applied: 'Applied',
  interviewing: 'Interviewing',
  negotiating: 'Negotiating',
  offer: 'Offer',
  rejected: 'Rejected',
  closed: 'Closed',
}

interface JobCardProps {
  job: Job
  ranking?: AiRanking | null
  contactCount?: number
}

export function JobCard({ job, ranking, contactCount = 0 }: JobCardProps) {
  return (
    <Card className="group hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <CardTitle className="text-base">
              <Link href={`/jobs/${job.id}`} className="hover:underline truncate block">
                {job.title}
              </Link>
            </CardTitle>
            <p className="mt-1 text-sm text-zinc-500 font-medium">{job.companyName}</p>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {ranking?.tier && (
              <Badge variant={TIER_COLORS[ranking.tier as keyof typeof TIER_COLORS] ?? 'secondary'}>
                {ranking.tier}
              </Badge>
            )}
            <Badge variant="outline">{STAGE_LABELS[job.stage] ?? job.stage}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
          {job.location && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {job.location}
            </span>
          )}
          <span className="flex items-center gap-1">
            <DollarSign className="h-3 w-3" />
            {formatCompensation(job.compensationMin, job.compensationMax, job.compensationNotes)}
          </span>
          {contactCount > 0 && (
            <span className="flex items-center gap-1 text-green-600">
              <Users className="h-3 w-3" />
              {contactCount} referral{contactCount > 1 ? 's' : ''}
            </span>
          )}
          {job.canonicalUrl && (
            <a
              href={job.canonicalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-zinc-900"
            >
              <ExternalLink className="h-3 w-3" />
              View posting
            </a>
          )}
        </div>
        {ranking?.suggestedNextAction && (
          <p className="mt-3 text-xs text-zinc-500 border-t border-zinc-100 pt-2">
            <span className="font-medium text-zinc-700">Next: </span>
            {ranking.suggestedNextAction}
          </p>
        )}
      </CardContent>
    </Card>
  )
}
