import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

const EXTRACTION_TOOL = {
  name: 'extract_job',
  description: 'Extract structured job details from the provided text or URL content.',
  input_schema: {
    type: 'object' as const,
    properties: {
      title: { type: 'string', description: 'Job title' },
      companyName: { type: 'string', description: 'Company name' },
      location: { type: 'string', description: 'Job location (city, remote, hybrid, etc.)' },
      compensationMin: { type: 'number', description: 'Minimum annual compensation in USD, if stated' },
      compensationMax: { type: 'number', description: 'Maximum annual compensation in USD, if stated' },
      compensationNotes: { type: 'string', description: 'Compensation details that cannot be expressed as a range' },
      description: { type: 'string', description: 'Full job description text (first 2000 chars)' },
      canonicalUrl: { type: 'string', description: 'The canonical job posting URL' },
      source: {
        type: 'string',
        enum: ['referral', 'self-applied', 'job-board', 'recruiter', 'manual', 'unknown'],
        description: 'Best guess at how this job was found',
      },
    },
    required: ['title', 'companyName'],
  },
}

export interface ExtractedJob {
  title: string
  companyName: string
  location?: string
  compensationMin?: number
  compensationMax?: number
  compensationNotes?: string
  description?: string
  canonicalUrl?: string
  source: 'referral' | 'self-applied' | 'job-board' | 'recruiter' | 'manual' | 'unknown'
}

export async function extractJobFromText(text: string): Promise<ExtractedJob> {
  const model = process.env.ANTHROPIC_EXTRACTION_MODEL ?? 'claude-haiku-4-5-20251001'

  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    tools: [EXTRACTION_TOOL],
    tool_choice: { type: 'tool', name: 'extract_job' },
    messages: [
      {
        role: 'user',
        content: `Extract the job details from the following content:\n\n${text.slice(0, 8000)}`,
      },
    ],
  })

  const toolUse = response.content.find((b) => b.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('No structured extraction result from AI')
  }

  const input = toolUse.input as ExtractedJob
  return {
    title: input.title,
    companyName: input.companyName,
    location: input.location,
    compensationMin: input.compensationMin,
    compensationMax: input.compensationMax,
    compensationNotes: input.compensationNotes,
    description: input.description,
    canonicalUrl: input.canonicalUrl,
    source: input.source ?? 'unknown',
  }
}
