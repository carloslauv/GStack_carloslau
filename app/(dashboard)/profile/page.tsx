'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Loader2 } from 'lucide-react'

interface ProfileData {
  resumeText?: string
  contextText?: string
  targetRoles?: string[]
  preferredCompanies?: string[]
  preferredSectors?: string[]
  constraints?: string
  location?: string
  compensationMin?: number
  compensationMax?: number
  strengths?: string[]
}

function arrayToString(arr?: string[] | null) {
  return (arr ?? []).join(', ')
}

function stringToArray(s: string) {
  return s
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [profile, setProfile] = useState<ProfileData>({})

  useEffect(() => {
    fetch('/api/profile')
      .then((r) => r.json())
      .then((d) => {
        setProfile(d.profile ?? {})
        setLoading(false)
      })
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Profile</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Your profile powers AI ranking. Fill it out once, update anytime.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="space-y-1.5">
          <Label>Resume / experience</Label>
          <Textarea
            rows={8}
            placeholder="Paste your resume or a summary of your experience..."
            value={profile.resumeText ?? ''}
            onChange={(e) => setProfile((p) => ({ ...p, resumeText: e.target.value }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Additional context</Label>
          <Textarea
            rows={4}
            placeholder="What kind of role are you looking for? Anything the AI should know..."
            value={profile.contextText ?? ''}
            onChange={(e) => setProfile((p) => ({ ...p, contextText: e.target.value }))}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Target roles (comma-separated)</Label>
            <Input
              placeholder="e.g. VP Product, CPO, Head of Growth"
              value={arrayToString(profile.targetRoles)}
              onChange={(e) => setProfile((p) => ({ ...p, targetRoles: stringToArray(e.target.value) }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Preferred sectors</Label>
            <Input
              placeholder="e.g. Fintech, SaaS, Consumer"
              value={arrayToString(profile.preferredSectors)}
              onChange={(e) => setProfile((p) => ({ ...p, preferredSectors: stringToArray(e.target.value) }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Preferred companies</Label>
            <Input
              placeholder="e.g. Stripe, Linear, Notion"
              value={arrayToString(profile.preferredCompanies)}
              onChange={(e) => setProfile((p) => ({ ...p, preferredCompanies: stringToArray(e.target.value) }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Location preference</Label>
            <Input
              placeholder="e.g. SF Bay Area, Remote"
              value={profile.location ?? ''}
              onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Comp min ($/yr)</Label>
            <Input
              type="number"
              placeholder="200000"
              value={profile.compensationMin ?? ''}
              onChange={(e) =>
                setProfile((p) => ({ ...p, compensationMin: Number(e.target.value) || undefined }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Comp max ($/yr)</Label>
            <Input
              type="number"
              placeholder="400000"
              value={profile.compensationMax ?? ''}
              onChange={(e) =>
                setProfile((p) => ({ ...p, compensationMax: Number(e.target.value) || undefined }))
              }
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Strengths (comma-separated)</Label>
          <Input
            placeholder="e.g. 0-to-1 product, GTM, fundraising, operator"
            value={arrayToString(profile.strengths)}
            onChange={(e) => setProfile((p) => ({ ...p, strengths: stringToArray(e.target.value) }))}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Constraints / hard nos</Label>
          <Textarea
            rows={2}
            placeholder="e.g. No pure sales roles, must be at least series B..."
            value={profile.constraints ?? ''}
            onChange={(e) => setProfile((p) => ({ ...p, constraints: e.target.value }))}
          />
        </div>

        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
          {saved ? 'Saved!' : 'Save profile'}
        </Button>
      </form>
    </div>
  )
}
