import { relations } from 'drizzle-orm'
import {
  jobs,
  companies,
  aiRankings,
  contacts,
  contactJobLinks,
  userProfiles,
  ingestionRuns,
} from './schema'

export const jobsRelations = relations(jobs, ({ one, many }) => ({
  company: one(companies, { fields: [jobs.companyId], references: [companies.id] }),
  ranking: one(aiRankings, { fields: [jobs.id], references: [aiRankings.jobId] }),
  contactLinks: many(contactJobLinks),
}))

export const companiesRelations = relations(companies, ({ many }) => ({
  jobs: many(jobs),
  contacts: many(contacts),
}))

export const aiRankingsRelations = relations(aiRankings, ({ one }) => ({
  job: one(jobs, { fields: [aiRankings.jobId], references: [jobs.id] }),
}))

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  company: one(companies, { fields: [contacts.companyId], references: [companies.id] }),
  jobLinks: many(contactJobLinks),
}))

export const contactJobLinksRelations = relations(contactJobLinks, ({ one }) => ({
  contact: one(contacts, { fields: [contactJobLinks.contactId], references: [contacts.id] }),
  job: one(jobs, { fields: [contactJobLinks.jobId], references: [jobs.id] }),
}))
