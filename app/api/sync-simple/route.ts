import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

const USER_ID = 'default-user'

export async function GET(request: NextRequest) {
  try {
    // Fetch directly without validation
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Fetch tasks
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    const tasksData = await tasksRes.json()

    // Fetch projects  
    const projectsRes = await fetch('https://api.todoist.com/api/v1/projects', { headers })
    const projectsData = await projectsRes.json()

    // Fetch labels
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    const labelsData = await labelsRes.json()

    // Insert data without validation (no transaction support in neon-http)
    // Insert projects
    if (projectsData.results) {
      for (const project of projectsData.results) {
        await db
          .insert(projects)
            .values({
              id: project.id,
              userId: USER_ID,
              name: project.name,
              color: project.color,
              parentId: project.parent_id || null,
              order: project.child_order || 0,
              commentCount: 0,
              isShared: project.is_shared || false,
              isFavorite: project.is_favorite || false,
              isInboxProject: project.is_inbox_project || false,
              isTeamInbox: project.is_team_inbox || false,
              url: `https://todoist.com/app/project/${project.id}`,
              viewStyle: project.view_style || 'list',
            })
            .onConflictDoUpdate({
              target: projects.id,
              set: {
                name: project.name,
                color: project.color,
                updatedAt: new Date(),
              },
            })
      }
    }

    // Insert labels
    if (labelsData.results) {
      for (const label of labelsData.results) {
        await db
          .insert(labels)
            .values({
              id: label.id,
              userId: USER_ID,
              name: label.name,
              color: label.color,
              order: label.order || 0,
              isFavorite: label.is_favorite || false,
            })
            .onConflictDoUpdate({
              target: labels.id,
              set: {
                name: label.name,
                color: label.color,
                updatedAt: new Date(),
              },
            })
      }
    }

    // Insert tasks
    if (tasksData.results) {
      for (const task of tasksData.results.slice(0, 10)) { // Just first 10 for testing
        await db
          .insert(tasks)
            .values({
              id: task.id,
              userId: USER_ID,
              projectId: task.project_id,
              sectionId: task.section_id,
              content: task.content,
              description: task.description || '',
              commentCount: 0,
              isCompleted: task.checked || false,
              order: task.child_order || 0,
              priority: task.priority || 1,
              due: task.due,
              url: `https://todoist.com/app/task/${task.id}`,
              todoistCreatedAt: new Date(task.added_at || Date.now()),
              creatorId: task.user_id,
              assigneeId: task.responsible_uid,
              assignerId: task.assigned_by_uid,
              labels: task.labels || [],
              syncId: null,
              completedAt: task.completed_at ? new Date(task.completed_at) : null,
            })
            .onConflictDoUpdate({
              target: tasks.id,
              set: {
                content: task.content,
                isCompleted: task.checked || false,
                updatedAt: new Date(),
              },
            })
      }
    }

    // Fetch saved data
    const savedTasks = await db.select().from(tasks).where(eq(tasks.userId, USER_ID))
    const savedProjects = await db.select().from(projects).where(eq(projects.userId, USER_ID))
    const savedLabels = await db.select().from(labels).where(eq(labels.userId, USER_ID))

    return ApiResponse.success({
      message: 'Simple sync completed',
      imported: {
        tasks: tasksData.results?.length || 0,
        projects: projectsData.results?.length || 0,
        labels: labelsData.results?.length || 0,
      },
      saved: {
        tasks: savedTasks.length,
        projects: savedProjects.length,
        labels: savedLabels.length,
      },
    })
  } catch (error) {
    console.error('Simple sync error:', error)
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Unknown error',
      500
    )
  }
}