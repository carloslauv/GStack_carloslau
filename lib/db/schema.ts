import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  integer,
  real,
  jsonb,
  uuid,
} from 'drizzle-orm/pg-core'

export const pipelineStageEnum = pgEnum('pipeline_stage', [
  'saved',
  'applied',
  'interviewing',
  'negotiating',
  'offer',
  'rejected',
  'closed',
])

export const sourceEnum = pgEnum('source', [
  'referral',
  'self-applied',
  'job-board',
  'recruiter',
  'manual',
  'unknown',
])

export const relationshipStrengthEnum = pgEnum('relationship_strength', [
  'strong',
  'medium',
  'weak',
  'cold',
])

export const outreachStatusEnum = pgEnum('outreach_status', [
  'not-started',
  'drafted',
  'sent',
  'responded',
  'declined',
])

export const userProfiles = pgTable('user_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').notNull().unique(),
  resumeText: text('resume_text'),
  contextText: text('context_text'),
  targetRoles: text('target_roles').array(),
  preferredCompanies: text('preferred_companies').array(),
  preferredSectors: text('preferred_sectors').array(),
  constraints: text('constraints'),
  location: text('location'),
  compensationMin: integer('compensation_min'),
  compensationMax: integer('compensation_max'),
  strengths: text('strengths').array(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const companies = pgTable('companies', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  website: text('website'),
  sector: text('sector'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const jobs = pgTable('jobs', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').notNull(),
  companyId: uuid('company_id').references(() => companies.id),
  title: text('title').notNull(),
  companyName: text('company_name').notNull(),
  location: text('location'),
  compensationMin: integer('compensation_min'),
  compensationMax: integer('compensation_max'),
  compensationNotes: text('compensation_notes'),
  description: text('description'),
  canonicalUrl: text('canonical_url'),
  source: sourceEnum('source').default('unknown').notNull(),
  stage: pipelineStageEnum('stage').default('saved').notNull(),
  notes: text('notes'),
  isDuplicate: integer('is_duplicate').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const aiRankings = pgTable('ai_rankings', {
  id: uuid('id').primaryKey().defaultRandom(),
  jobId: uuid('job_id')
    .references(() => jobs.id, { onDelete: 'cascade' })
    .notNull(),
  clerkUserId: text('clerk_user_id').notNull(),
  score: real('score'),
  tier: text('tier'),
  confidence: real('confidence'),
  rationale: text('rationale'),
  risks: text('risks').array(),
  missingInfo: text('missing_info').array(),
  suggestedNextAction: text('suggested_next_action'),
  referralAvailable: integer('referral_available').default(0),
  rawResponse: jsonb('raw_response'),
  model: text('model'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const ingestionRuns = pgTable('ingestion_runs', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').notNull(),
  urls: text('urls').array(),
  status: text('status').notNull(),
  jobsCreated: integer('jobs_created').default(0),
  errors: jsonb('errors'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  completedAt: timestamp('completed_at'),
})

export const contacts = pgTable('contacts', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').notNull(),
  name: text('name').notNull(),
  linkedinUrl: text('linkedin_url'),
  linkedinSnippet: text('linkedin_snippet'),
  companyId: uuid('company_id').references(() => companies.id),
  currentCompany: text('current_company'),
  currentTitle: text('current_title'),
  relationshipStrength: relationshipStrengthEnum('relationship_strength').default('cold'),
  outreachStatus: outreachStatusEnum('outreach_status').default('not-started'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const contactJobLinks = pgTable('contact_job_links', {
  id: uuid('id').primaryKey().defaultRandom(),
  contactId: uuid('contact_id')
    .references(() => contacts.id, { onDelete: 'cascade' })
    .notNull(),
  jobId: uuid('job_id')
    .references(() => jobs.id, { onDelete: 'cascade' })
    .notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export type UserProfile = typeof userProfiles.$inferSelect
export type NewUserProfile = typeof userProfiles.$inferInsert
export type Company = typeof companies.$inferSelect
export type NewCompany = typeof companies.$inferInsert
export type Job = typeof jobs.$inferSelect
export type NewJob = typeof jobs.$inferInsert
export type AiRanking = typeof aiRankings.$inferSelect
export type NewAiRanking = typeof aiRankings.$inferInsert
export type Contact = typeof contacts.$inferSelect
export type NewContact = typeof contacts.$inferInsert
export type ContactJobLink = typeof contactJobLinks.$inferSelect
