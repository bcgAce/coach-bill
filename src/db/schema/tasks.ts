import { pgTable, text, timestamp, integer, boolean, jsonb, index } from 'drizzle-orm/pg-core'
import { createInsertSchema, createSelectSchema } from 'drizzle-zod'
import { z } from 'zod'

export const tasks = pgTable('tasks', {
  id: text('id').primaryKey(), // Todoist task ID
  userId: text('user_id').notNull(), // Our user ID
  projectId: text('project_id').notNull(),
  sectionId: text('section_id'),
  content: text('content').notNull(),
  description: text('description').notNull().default(''),
  commentCount: integer('comment_count').notNull().default(0),
  isCompleted: boolean('is_completed').notNull().default(false),
  order: integer('order').notNull(),
  priority: integer('priority').notNull().default(1),
  due: jsonb('due'), // Store the entire due object as JSON
  url: text('url').notNull(),
  todoistCreatedAt: timestamp('todoist_created_at').notNull(),
  creatorId: text('creator_id').notNull(),
  assigneeId: text('assignee_id'),
  assignerId: text('assigner_id'),
  labels: text('labels').array().notNull().default([]),
  syncId: text('sync_id'),
  completedAt: timestamp('completed_at'),
  lastSyncedAt: timestamp('last_synced_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('user_id_idx').on(table.userId),
  projectIdIdx: index('project_id_idx').on(table.projectId),
  isCompletedIdx: index('is_completed_idx').on(table.isCompleted),
  dueDateIdx: index('due_date_idx').on(table.due),
}))

export const projects = pgTable('projects', {
  id: text('id').primaryKey(), // Todoist project ID
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  color: text('color').notNull(),
  parentId: text('parent_id'),
  order: integer('order').notNull(),
  commentCount: integer('comment_count').notNull().default(0),
  isShared: boolean('is_shared').notNull().default(false),
  isFavorite: boolean('is_favorite').notNull().default(false),
  isInboxProject: boolean('is_inbox_project').notNull().default(false),
  isTeamInbox: boolean('is_team_inbox').notNull().default(false),
  url: text('url').notNull(),
  viewStyle: text('view_style').notNull(),
  lastSyncedAt: timestamp('last_synced_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('project_user_id_idx').on(table.userId),
}))

export const labels = pgTable('labels', {
  id: text('id').primaryKey(), // Todoist label ID
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  color: text('color').notNull(),
  order: integer('order').notNull(),
  isFavorite: boolean('is_favorite').notNull().default(false),
  lastSyncedAt: timestamp('last_synced_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => ({
  userIdIdx: index('label_user_id_idx').on(table.userId),
}))

export const syncTokens = pgTable('sync_tokens', {
  id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text('user_id').notNull().unique(),
  syncToken: text('sync_token').notNull(),
  lastSyncedAt: timestamp('last_synced_at').defaultNow().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Create Zod schemas
export const insertTaskSchema = createInsertSchema(tasks, {
  priority: z.number().min(1).max(4),
  labels: z.array(z.string()),
})

export const selectTaskSchema = createSelectSchema(tasks)

export const insertProjectSchema = createInsertSchema(projects)
export const selectProjectSchema = createSelectSchema(projects)

export const insertLabelSchema = createInsertSchema(labels)
export const selectLabelSchema = createSelectSchema(labels)

export const insertSyncTokenSchema = createInsertSchema(syncTokens)
export const selectSyncTokenSchema = createSelectSchema(syncTokens)

// Type exports
export type Task = z.infer<typeof selectTaskSchema>
export type NewTask = z.infer<typeof insertTaskSchema>
export type Project = z.infer<typeof selectProjectSchema>
export type NewProject = z.infer<typeof insertProjectSchema>
export type Label = z.infer<typeof selectLabelSchema>
export type NewLabel = z.infer<typeof insertLabelSchema>
export type SyncToken = z.infer<typeof selectSyncTokenSchema>
export type NewSyncToken = z.infer<typeof insertSyncTokenSchema>