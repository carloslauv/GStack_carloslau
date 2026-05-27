import Anthropic from '@anthropic-ai/sdk'
import type { UserProfile, Job } from '../db/schema'

const client = new Anthropic()

const RANKING_TOOL = {
  name: 'rank_job',
  description: 'Rank a job opportunity against a candidate profile.',
  input_schema: {
    type: 'object' as const,
    properties: {
      score: {
        type: 'number',
        description: 'Overall fit score from 0–100',
      },
      tier: {
        type: 'string',
        enum: ['A', 'B', 'C', 'D'],
        description: 'A = top priority, B = strong fit, C = possible, D = weak/skip',
      },
      confidence: {
        type: 'number',
        description: 'Confidence in ranking from 0–1 (1 = very confident)',
      },
      rationale: {
        type: 'string',
        description: 'Concise rationale for the score (2–4 sentences)',
      },
      risks: {
        type: 'array',
        items: { type: 'string' },
        description: 'Key risks or concerns about this role',
      },
      missingInfo: {
        type: 'array',
        items: { type: 'string' },
        description: 'Important information missing from the job posting',
      },
      suggestedNextAction: {
        type: 'string',
        description: 'Concrete next step the candidate should take',
      },
      referralAvailable: {
        type: 'boolean',
        description: 'Whether a known referral contact exists for this company',
      },
    },
    required: ['score', 'tier', 'confidence', 'rationale', 'risks', 'missingInfo', 'suggestedNextAction', 'referralAvailable'],
  },
}

export interface RankingResult {
  score: number
  tier: string
  confidence: number
  rationale: string
  risks: string[]
  missingInfo: string[]
  suggestedNextAction: string
  referralAvailable: boolean
  model: string
}

export async function rankJob(
  job: Pick<Job, 'title' | 'companyName' | 'location' | 'description' | 'compensationMin' | 'compensationMax' | 'compensationNotes'>,
  profile: Pick<UserProfile, 'resumeText' | 'contextText' | 'targetRoles' | 'preferredCompanies' | 'preferredSectors' | 'constraints' | 'location' | 'compensationMin' | 'compensationMax' | 'strengths'>,
  hasReferral: boolean,
): Promise<RankingResult> {
  const model = process.env.ANTHROPIC_RANKING_MODEL ?? 'claude-sonnet-4-6'

  const profileContext = [
    profile.resumeText && `RESUME:\n${profile.resumeText}`,
    profile.contextText && `ADDITIONAL CONTEXT:\n${profile.contextText}`,
    profile.targetRoles?.length && `TARGET ROLES: ${profile.targetRoles.join(', ')}`,
    profile.preferredSectors?.length && `PREFERRED SECTORS: ${profile.preferredSectors.join(', ')}`,
    profile.preferredCompanies?.length && `PREFERRED COMPANIES: ${profile.preferredCompanies.join(', ')}`,
    profile.location && `LOCATION PREFERENCE: ${profile.location}`,
    (profile.compensationMin || profile.compensationMax) &&
      `COMP RANGE: $${profile.compensationMin ?? 0}k–$${profile.compensationMax ?? '∞'}`,
    profile.constraints && `CONSTRAINTS: ${profile.constraints}`,
    profile.strengths?.length && `STRENGTHS: ${profile.strengths.join(', ')}`,
  ]
    .filter(Boolean)
    .join('\n\n')

  const jobContext = [
    `ROLE: ${job.title} at ${job.companyName}`,
    job.location && `LOCATION: ${job.location}`,
    (job.compensationMin || job.compensationMax || job.compensationNotes) &&
      `COMP: ${job.compensationNotes ?? `$${job.compensationMin ?? '?'}–$${job.compensationMax ?? '?'}`}`,
    job.description && `DESCRIPTION:\n${job.description?.slice(0, 4000)}`,
    hasReferral && `NOTE: The candidate has a referral contact at this company.`,
  ]
    .filter(Boolean)
    .join('\n')

  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    tools: [RANKING_TOOL],
    tool_choice: { type: 'tool', name: 'rank_job' },
    messages: [
      {
        role: 'user',
        content: `You are evaluating job fit for an experienced founder/operator seeking a full-time role.

CANDIDATE PROFILE:
${profileContext}

JOB POSTING:
${jobContext}

Rank this job opportunity for this candidate. Be honest about risks and fit. Referral availability is a strong positive signal.`,
      },
    ],
  })

  const toolUse = response.content.find((b) => b.type === 'tool_use')
  if (!toolUse || toolUse.type !== 'tool_use') {
    throw new Error('No structured ranking result from AI')
  }

  const result = toolUse.input as {
    score: number
    tier: string
    confidence: number
    rationale: string
    risks: string[]
    missingInfo: string[]
    suggestedNextAction: string
    referralAvailable: boolean
  }

  return { ...result, model }
}
