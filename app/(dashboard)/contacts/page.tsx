'use client'

import { useEffect, useState } from 'react'
import { Plus, Loader2 } from 'lucide-react'
import { ContactCard } from '@/components/contacts/contact-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import type { Contact } from '@/lib/db/schema'

const STRENGTHS = ['strong', 'medium', 'weak', 'cold'] as const
const OUTREACH = ['not-started', 'drafted', 'sent', 'responded', 'declined'] as const

export default function ContactsPage() {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<Partial<Contact>>({
    relationshipStrength: 'cold',
    outreachStatus: 'not-started',
  })

  async function fetchContacts() {
    setLoading(true)
    const res = await fetch('/api/contacts')
    const data = await res.json()
    setContacts(data.contacts ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchContacts() }, [])

  async function handleSave() {
    if (!form.name) return
    setSaving(true)
    await fetch('/api/contacts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setOpen(false)
    setForm({ relationshipStrength: 'cold', outreachStatus: 'not-started' })
    fetchContacts()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">Contacts</h1>
          <p className="mt-1 text-sm text-zinc-500">{contacts.length} in your referral map</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-1" />
              Add contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add contact</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label>Full name *</Label>
                <Input
                  value={form.name ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="Jane Smith"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Current title</Label>
                <Input
                  value={form.currentTitle ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, currentTitle: e.target.value }))}
                  placeholder="VP Engineering"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Current company</Label>
                <Input
                  value={form.currentCompany ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, currentCompany: e.target.value }))}
                  placeholder="Acme Inc"
                />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn URL</Label>
                <Input
                  value={form.linkedinUrl ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))}
                  placeholder="https://linkedin.com/in/..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>LinkedIn snippet (paste profile text)</Label>
                <Textarea
                  rows={3}
                  value={form.linkedinSnippet ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, linkedinSnippet: e.target.value }))}
                  placeholder="Paste LinkedIn profile text here..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Relationship</Label>
                  <Select
                    value={form.relationshipStrength ?? 'cold'}
                    onValueChange={(v) => setForm((p) => ({ ...p, relationshipStrength: v as Contact['relationshipStrength'] }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {STRENGTHS.map((s) => (
                        <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Outreach status</Label>
                  <Select
                    value={form.outreachStatus ?? 'not-started'}
                    onValueChange={(v) => setForm((p) => ({ ...p, outreachStatus: v as Contact['outreachStatus'] }))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {OUTREACH.map((s) => (
                        <SelectItem key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Notes</Label>
                <Textarea
                  rows={2}
                  value={form.notes ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="How do you know them, warm intro potential..."
                />
              </div>
              <Button onClick={handleSave} disabled={saving || !form.name}>
                {saving ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
                Save contact
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
        </div>
      ) : contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-200 bg-white p-16 text-center">
          <p className="text-sm text-zinc-500">No contacts yet. Add people from your network.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {contacts.map((c) => (
            <ContactCard key={c.id} contact={c} />
          ))}
        </div>
      )}
    </div>
  )
}
