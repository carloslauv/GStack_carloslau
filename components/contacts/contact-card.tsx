'use client'

import { ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import type { Contact } from '@/lib/db/schema'

const STRENGTH_COLORS = {
  strong: 'success',
  medium: 'secondary',
  weak: 'warning',
  cold: 'outline',
} as const

const OUTREACH_LABELS: Record<string, string> = {
  'not-started': 'Not started',
  drafted: 'Drafted',
  sent: 'Sent',
  responded: 'Responded',
  declined: 'Declined',
}

interface ContactCardProps {
  contact: Contact
  jobCount?: number
}

export function ContactCard({ contact, jobCount = 0 }: ContactCardProps) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base">{contact.name}</CardTitle>
            {(contact.currentTitle || contact.currentCompany) && (
              <p className="mt-0.5 text-sm text-zinc-500">
                {[contact.currentTitle, contact.currentCompany].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <Badge
              variant={STRENGTH_COLORS[contact.relationshipStrength ?? 'cold']}
            >
              {contact.relationshipStrength ?? 'cold'}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-3 text-xs text-zinc-500">
          <span>Outreach: {OUTREACH_LABELS[contact.outreachStatus ?? 'not-started']}</span>
          {jobCount > 0 && (
            <span className="text-green-600">
              Linked to {jobCount} job{jobCount > 1 ? 's' : ''}
            </span>
          )}
          {contact.linkedinUrl && (
            <a
              href={contact.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-zinc-900"
            >
              <ExternalLink className="h-3 w-3" />
              LinkedIn
            </a>
          )}
        </div>
        {contact.notes && (
          <p className="mt-2 text-xs text-zinc-500 border-t border-zinc-100 pt-2">{contact.notes}</p>
        )}
      </CardContent>
    </Card>
  )
}
