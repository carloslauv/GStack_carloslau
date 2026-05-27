'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Plus, Loader2 } from 'lucide-react'
import { JobCard } from '@/components/jobs/job-card'
import { JobFilters } from '@/components/jobs/job-filters'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Job, AiRanking } from '@/lib/db/schema'

type JobWithRanking = Job & { ranking?: AiRanking | null }

const SOURCES = ['referral', 'self-applied', 'job-board', 'recruiter', 'manual', 'unknown'] as const

function JobsContent() {
  const searchParams = useSearchParams()
  const [jobs, setJobs] = useState<JobWithRanking[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [saving, setSaving] = useState(false)

  // Add job form state
  const [urls, setUrls] = useState('')
  const [pastedText, setPastedText] = useState('')
  const [extracted, setExtracted] = useState<Partial<Job> | null>(null)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    const stage = searchParams.get('stage')
    const source = searchParams.get('source')
    const tier = searchParams.get('tier')
    if (stage) params.set('stage', stage)
    if (source) params.set('source', source)
    if (tier) params.set('tier', tier)
    const res = await fetch(`/api/jobs?${params.toString()}`)
    const data = await res.json()
    setJobs(data.jobs ?? [])
    setLoading(false)
  }, [searchParams])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  async function handleExtract() {
    setExtracting(true)
    const text = urls.trim() || pastedText.trim()
    if (!text) { setExtracting(false); return }
    const res = await fetch('/api/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    })
    const data = await res.json()
    setExtracted(data.job ?? null)
    setExtracting(false)
  }

  async function handleSave() {
    if (!extracted) return
    setSaving(true)
    await fetch('/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(extracted),
    })
    setSaving(false)
    setAddOpen(false)
    setExtracted(null)
    setUrls('')
    setPastedText('')
    fetchJobs()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Jobs</h1>
          <p className="mt-1 text-sm text-zinc-500">{jobs.length} total</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" />
              Add jobs
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add job{extracted ? ' – Review & save' : ''}</DialogTitle>
            </DialogHeader>

            {!extracted ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Job URL(s)</Label>
                  <Textarea
                    placeholder="Paste one or more job URLs, one per line"
                    rows={3}
                    value={urls}
                    onChange={(e) => setUrls(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Or paste job description text</Label>
                  <Textarea
                    placeholder="Paste job description if URL extraction fails"
                    rows={5}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                  />
                </div>
                <Button onClick={handleExtract} disabled={extracting || (!urls.trim() && !pastedText.trim())}>
                  {extracting ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
                  Extract with AI
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Job title</Label>
                    <Input
                      value={extracted.title ?? ''}
                      onChange={(e) => setExtracted((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Company</Label>
                    <Input
                      value={extracted.companyName ?? ''}
                      onChange={(e) => setExtracted((p) => ({ ...p, companyName: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Location</Label>
                    <Input
                      value={extracted.location ?? ''}
                      onChange={(e) => setExtracted((p) => ({ ...p, location: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Source</Label>
                    <Select
                      value={extracted.source ?? 'unknown'}
                      onValueChange={(v) => setExtracted((p) => ({ ...p, source: v as Job['source'] }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {SOURCES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Comp min ($)</Label>
                    <Input
                      type="number"
                      value={extracted.compensationMin ?? ''}
                      onChange={(e) => setExtracted((p) => ({ ...p, compensationMin: Number(e.target.value) || undefined }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Comp max ($)</Label>
                    <Input
                      type="number"
                      value={extracted.compensationMax ?? ''}
                      onChange={(e) => setExtracted((p) => ({ ...p, compensationMax: Number(e.target.value) || undefined }))}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Job URL</Label>
                  <Input
                    value={extracted.canonicalUrl ?? ''}
                    onChange={(e) => setExtracted((p) => ({ ...p, canonicalUrl: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea
                    rows={4}
                    value={extracted.description ?? ''}
                    onChange={(e) => setExtracted((p) => ({ ...p, description: e.target.value }))}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={saving}>
                    {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
                    Save job
                  </Button>
                  <Button variant="outline" onClick={() => setExtracted(null)}>
                    Back
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>

      <JobFilters />

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
        </div>
      ) : jobs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-white p-16 text-center">
          <p className="text-sm text-zinc-500">No jobs yet. Add your first job above.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} ranking={job.ranking} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function JobsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-zinc-400" /></div>}>
      <JobsContent />
    </Suspense>
  )
}
