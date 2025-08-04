import { NextRequest } from 'next/server'
import { ApiResponse, withErrorHandling } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels, syncTokens } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

// For now, we'll use a hardcoded user ID. In production, this would come from auth
const USER_ID = 'default-user'

async function handleGET(request: NextRequest) {
  try {
    // Fetch data from Todoist REST API without validation
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Fetch tasks
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    const tasksData = await tasksRes.json()

    // Fetch projects  
    const projectsRes = await fetch('https://api.todoist.com/api/v1/projects', { headers })
    if (!projectsRes.ok) throw new Error(`Projects API failed: ${projectsRes.statusText}`)
    const projectsData = await projectsRes.json()

    // Fetch labels
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
    const labelsData = await labelsRes.json()

    // Update all data (no transaction support in neon-http)
    // Update projects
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
              parentId: project.parent_id || null,
              order: project.child_order || 0,
              isShared: project.is_shared || false,
              isFavorite: project.is_favorite || false,
              viewStyle: project.view_style || 'list',
              updatedAt: new Date(),
              lastSyncedAt: new Date(),
            },
          })
      }
    }

    // Update labels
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
              order: label.order || 0,
              isFavorite: label.is_favorite || false,
              updatedAt: new Date(),
              lastSyncedAt: new Date(),
            },
          })
      }
    }

    // Update tasks
    if (tasksData.results) {
      for (const task of tasksData.results) {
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
              projectId: task.project_id,
              sectionId: task.section_id,
              content: task.content,
              description: task.description || '',
              isCompleted: task.checked || false,
              order: task.child_order || 0,
              priority: task.priority || 1,
              due: task.due,
              assigneeId: task.responsible_uid,
              assignerId: task.assigned_by_uid,
              labels: task.labels || [],
              completedAt: task.completed_at ? new Date(task.completed_at) : null,
              updatedAt: new Date(),
              lastSyncedAt: new Date(),
            },
          })
      }
    }

    // Update sync timestamp
    await db
      .insert(syncTokens)
      .values({
        userId: USER_ID,
        syncToken: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: syncTokens.userId,
        set: {
          syncToken: new Date().toISOString(),
          updatedAt: new Date(),
          lastSyncedAt: new Date(),
        },
      })

    // Fetch all tasks for the user
    const userTasks = await db
      .select()
      .from(tasks)
      .where(eq(tasks.userId, USER_ID))
      .orderBy(tasks.order)

    const userProjects = await db
      .select()
      .from(projects)
      .where(eq(projects.userId, USER_ID))
      .orderBy(projects.order)

    const userLabels = await db
      .select()
      .from(labels)
      .where(eq(labels.userId, USER_ID))
      .orderBy(labels.order)

    return ApiResponse.success({
      message: 'Sync completed successfully',
      data: {
        tasks: userTasks,
        projects: userProjects,
        labels: userLabels,
        syncedAt: new Date().toISOString(),
        imported: {
          tasks: tasksData.results?.length || 0,
          projects: projectsData.results?.length || 0,
          labels: labelsData.results?.length || 0,
        },
      },
    })
  } catch (error) {
    console.error('Sync error:', error)
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Failed to sync with Todoist',
      500
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    return await handleGET(request)
  } catch (error) {
    console.error('Sync error:', error)
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Failed to sync with Todoist',
      500
    )
  }
}