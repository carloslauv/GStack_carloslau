'use client'

import { useState } from 'react'
import { Loader2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'

export default function ImportPage() {
  const [csvText, setCsvText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ imported: number; errors: string[] } | null>(null)

  async function handleImport() {
    if (!csvText.trim()) return
    setLoading(true)
    setResult(null)
    const res = await fetch('/api/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csv: csvText }),
    })
    const data = await res.json()
    setResult(data)
    setLoading(false)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Import from Google Sheets</h1>
        <p className="mt-1 text-sm text-zinc-500">
          One-time import from your Applications spreadsheet. Export your sheet as CSV, paste it below.
        </p>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="font-semibold text-zinc-900 mb-1.5">Expected columns</h2>
          <p className="text-sm text-zinc-500 font-mono bg-zinc-50 rounded p-3 text-xs leading-relaxed">
            Company, Role, Status, Source, Location, CompMin, CompMax, Notes, URL, Date
          </p>
          <p className="mt-2 text-xs text-zinc-400">
            Columns are matched by name (case-insensitive). Extra columns are ignored. Status maps to pipeline
            stage; unknown values default to &quot;saved&quot;.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label>CSV data</Label>
          <Textarea
            rows={12}
            placeholder="Paste CSV content here (including header row)..."
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="font-mono text-xs"
          />
        </div>

        <Button onClick={handleImport} disabled={loading || !csvText.trim()}>
          {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : null}
          Import rows
        </Button>
      </div>

      {result && (
        <div className={`rounded-xl border p-5 ${result.errors.length === 0 ? 'border-green-200 bg-green-50' : 'border-yellow-200 bg-yellow-50'}`}>
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <span className="font-semibold text-zinc-900">
              {result.imported} row{result.imported !== 1 ? 's' : ''} imported
            </span>
          </div>
          {result.errors.length > 0 && (
            <ul className="text-sm text-yellow-800 space-y-0.5">
              {result.errors.map((e, i) => (
                <li key={i}>· {e}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
