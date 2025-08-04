import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

const USER_ID = 'default-user'

export async function GET(request: NextRequest) {
  try {
    // Get raw tasks
    const rawTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, USER_ID))
      .limit(5)

    // Get tasks with projects
    const tasksWithProjects = await db
      .select({
        task: tasks,
        project: projects,
      })
      .from(tasks)
      .leftJoin(projects, eq(tasks.projectId, projects.id))
      .where(eq(tasks.userId, USER_ID))
      .limit(5)

    // Get all labels
    const allLabels = await db
      .select()
      .from(labels)
      .where(eq(labels.userId, USER_ID))

    return ApiResponse.success({
      rawTasks: rawTasks.length,
      tasksWithProjects: tasksWithProjects.length,
      labels: allLabels.length,
      sampleTask: rawTasks[0] || null,
      sampleTaskWithProject: tasksWithProjects[0] || null,
    })
  } catch (error) {
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Failed to fetch tasks',
      500
    )
  }
}