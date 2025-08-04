import { z } from 'zod'

// Todoist Due Date Schema
export const todoistDueSchema = z.object({
  date: z.string(),
  string: z.string(),
  datetime: z.string().optional().nullable(),
  timezone: z.string().optional().nullable(),
  is_recurring: z.boolean(),
})

// Todoist Task Schema (API v1 ItemSyncView)
export const todoistTaskSchema = z.object({
  id: z.string(),
  user_id: z.string(),
  project_id: z.string(),
  section_id: z.string().nullable(),
  parent_id: z.string().nullable(),
  content: z.string(),
  description: z.string(),
  checked: z.boolean(),
  child_order: z.number(),
  priority: z.number().min(1).max(4),
  due: todoistDueSchema.nullable(),
  labels: z.array(z.string()),
  added_at: z.string().nullable(),
  completed_at: z.string().nullable(),
  updated_at: z.string().nullable(),
  is_deleted: z.boolean(),
  added_by_uid: z.string().nullable(),
  responsible_uid: z.string().nullable(),
  assigned_by_uid: z.string().nullable(),
})

// Todoist Project Schema
export const todoistProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  parent_id: z.string().nullable().optional(),
  child_order: z.number(),
  is_shared: z.boolean(),
  is_favorite: z.boolean(),
  is_inbox_project: z.boolean().optional(),
  is_team_inbox: z.boolean().optional(),
  view_style: z.string(),
  // Legacy fields that might be present
  order: z.number().optional(),
  comment_count: z.number().optional(),
  url: z.string().optional(),
})

// Todoist Label Schema
export const todoistLabelSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  order: z.number(),
  is_favorite: z.boolean(),
})

// Sync Response Schema
export const todoistSyncResponseSchema = z.object({
  sync_token: z.string(),
  full_sync: z.boolean(),
  items: z.array(todoistTaskSchema).optional(),
  projects: z.array(todoistProjectSchema).optional(),
  labels: z.array(todoistLabelSchema).optional(),
})

// Paginated Response Schemas
export const todoistPaginatedTasksSchema = z.object({
  results: z.array(todoistTaskSchema),
  next_cursor: z.string().nullable(),
})

export const todoistPaginatedProjectsSchema = z.object({
  results: z.array(todoistProjectSchema),
  next_cursor: z.string().nullable(),
})

export const todoistPaginatedLabelsSchema = z.object({
  results: z.array(todoistLabelSchema),
  next_cursor: z.string().nullable(),
})

// Type exports
export type TodoistTask = z.infer<typeof todoistTaskSchema>
export type TodoistProject = z.infer<typeof todoistProjectSchema>
export type TodoistLabel = z.infer<typeof todoistLabelSchema>
export type TodoistSyncResponse = z.infer<typeof todoistSyncResponseSchema>
export type TodoistDue = z.infer<typeof todoistDueSchema>
export type TodoistPaginatedTasks = z.infer<typeof todoistPaginatedTasksSchema>
export type TodoistPaginatedProjects = z.infer<typeof todoistPaginatedProjectsSchema>
export type TodoistPaginatedLabels = z.infer<typeof todoistPaginatedLabelsSchema>