import { NextRequest } from 'next/server'
import { ApiResponse, withErrorHandling } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels } from '@/src/db/schema/tasks'
import { eq, and, isNull } from 'drizzle-orm'
import { z } from 'zod'

// For now, we'll use a hardcoded user ID. In production, this would come from auth
const USER_ID = 'default-user'

async function handleGET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const projectId = searchParams.get('projectId')
  const showCompleted = searchParams.get('showCompleted') === 'true'

  // Build query conditions
  const conditions = [eq(tasks.userId, USER_ID)]
  
  if (projectId) {
    conditions.push(eq(tasks.projectId, projectId))
  }
  
  if (!showCompleted) {
    conditions.push(eq(tasks.isCompleted, false))
  }

  // Fetch tasks with their projects
  const userTasks = await db
    .select({
      task: tasks,
      project: projects,
    })
    .from(tasks)
    .leftJoin(projects, eq(tasks.projectId, projects.id))
    .where(and(...conditions))
    .orderBy(tasks.order)

  // Fetch labels separately for now
  const userLabels = await db
    .select()
    .from(labels)
    .where(eq(labels.userId, USER_ID))

  // Create a label map for easy lookup
  const labelMap = Object.fromEntries(
    userLabels.map(label => [label.id, label])
  )

  // Transform the results to include label details
  const tasksWithDetails = userTasks.map(({ task, project }) => ({
    ...task,
    project,
    labelDetails: task.labels.map(labelId => labelMap[labelId]).filter(Boolean),
  }))

  return ApiResponse.success({
    tasks: tasksWithDetails,
    total: tasksWithDetails.length,
  })
}

export async function GET(request: NextRequest) {
  try {
    return await handleGET(request)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return ApiResponse.validationError(error)
    }
    const message = error instanceof Error ? error.message : 'Internal server error'
    return ApiResponse.error(message, 500, error)
  }
}