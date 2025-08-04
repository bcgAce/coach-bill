import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

const USER_ID = 'default-user'

export async function GET(request: NextRequest) {
  const log: string[] = []
  
  try {
    log.push('Starting sync...')
    
    // Fetch data from Todoist
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    log.push('Fetching tasks...')
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    const tasksData = await tasksRes.json()
    log.push(`Fetched ${tasksData.results?.length || 0} tasks`)

    log.push('Fetching projects...')
    const projectsRes = await fetch('https://api.todoist.com/api/v1/projects', { headers })
    if (!projectsRes.ok) throw new Error(`Projects API failed: ${projectsRes.statusText}`)
    const projectsData = await projectsRes.json()
    log.push(`Fetched ${projectsData.results?.length || 0} projects`)

    log.push('Fetching labels...')
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
    const labelsData = await labelsRes.json()
    log.push(`Fetched ${labelsData.results?.length || 0} labels`)

    // Insert just ONE task to test
    log.push('Testing database insert with one task...')
    if (tasksData.results && tasksData.results.length > 0) {
      const firstTask = tasksData.results[0]
      log.push(`Inserting task: ${firstTask.id} - ${firstTask.content}`)
      
      try {
        await db
          .insert(tasks)
          .values({
            id: firstTask.id,
            userId: USER_ID,
            projectId: firstTask.project_id,
            sectionId: firstTask.section_id,
            content: firstTask.content,
            description: firstTask.description || '',
            commentCount: 0,
            isCompleted: firstTask.checked || false,
            order: firstTask.child_order || 0,
            priority: firstTask.priority || 1,
            due: firstTask.due,
            url: `https://todoist.com/app/task/${firstTask.id}`,
            todoistCreatedAt: new Date(firstTask.added_at || Date.now()),
            creatorId: firstTask.user_id,
            assigneeId: firstTask.responsible_uid,
            assignerId: firstTask.assigned_by_uid,
            labels: firstTask.labels || [],
            syncId: null,
            completedAt: firstTask.completed_at ? new Date(firstTask.completed_at) : null,
          })
          .onConflictDoUpdate({
            target: tasks.id,
            set: { updatedAt: new Date() },
          })
        log.push('Successfully inserted/updated task')
      } catch (dbError) {
        log.push(`Database error: ${dbError}`)
        throw dbError
      }
    }

    // Count current tasks
    const taskCount = await db.select().from(tasks).where(eq(tasks.userId, USER_ID))
    log.push(`Total tasks in database: ${taskCount.length}`)

    return ApiResponse.success({
      message: 'Sync test completed',
      log,
      counts: {
        fetched: {
          tasks: tasksData.results?.length || 0,
          projects: projectsData.results?.length || 0,
          labels: labelsData.results?.length || 0,
        },
        inDatabase: {
          tasks: taskCount.length,
        },
      },
    })
  } catch (error) {
    log.push(`ERROR: ${error}`)
    return ApiResponse.success({
      message: 'Sync failed',
      log,
      error: String(error),
    })
  }
}