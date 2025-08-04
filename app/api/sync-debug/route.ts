import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { getTodoistClient } from '@/src/lib/todoist-client'
import { db } from '@/src/lib/db'
import { tasks, projects, labels } from '@/src/db/schema/tasks'

const USER_ID = 'default-user'

export async function GET(request: NextRequest) {
  const debug = {
    step: '',
    error: null as any,
    tasksResponse: null as any,
    projectsResponse: null as any,
    labelsResponse: null as any,
    dbInserts: {
      projects: 0,
      labels: 0,
      tasks: 0,
    },
  }

  try {
    const todoistClient = getTodoistClient()
    
    // Step 1: Fetch tasks
    debug.step = 'Fetching tasks'
    try {
      const tasksResponse = await todoistClient.getTasks()
      debug.tasksResponse = {
        count: tasksResponse.results.length,
        hasNextCursor: !!tasksResponse.next_cursor,
        firstTask: tasksResponse.results[0],
      }
    } catch (e) {
      debug.error = { step: 'tasks', error: String(e) }
      throw e
    }

    // Step 2: Fetch projects
    debug.step = 'Fetching projects'
    try {
      const projectsResponse = await todoistClient.getActiveProjects()
      debug.projectsResponse = {
        count: projectsResponse.results.length,
        hasNextCursor: !!projectsResponse.next_cursor,
        firstProject: projectsResponse.results[0],
      }
    } catch (e) {
      debug.error = { step: 'projects', error: String(e) }
      throw e
    }

    // Step 3: Fetch labels
    debug.step = 'Fetching labels'
    try {
      const labelsResponse = await todoistClient.getLabels()
      debug.labelsResponse = {
        count: labelsResponse.results.length,
        hasNextCursor: !!labelsResponse.next_cursor,
        firstLabel: labelsResponse.results[0],
      }
    } catch (e) {
      debug.error = { step: 'labels', error: String(e) }
      throw e
    }

    // Step 4: Insert one project as a test
    debug.step = 'Testing database insert'
    try {
      const testProject = debug.projectsResponse.firstProject
      if (testProject) {
        await db
          .insert(projects)
          .values({
            id: testProject.id,
            userId: USER_ID,
            name: testProject.name,
            color: testProject.color,
            parentId: testProject.parent_id || null,
            order: testProject.child_order || 0,
            commentCount: 0,
            isShared: testProject.is_shared || false,
            isFavorite: testProject.is_favorite || false,
            isInboxProject: testProject.is_inbox_project || false,
            isTeamInbox: testProject.is_team_inbox || false,
            url: `https://todoist.com/app/project/${testProject.id}`,
            viewStyle: testProject.view_style || 'list',
          })
          .onConflictDoUpdate({
            target: projects.id,
            set: { updatedAt: new Date() },
          })
        debug.dbInserts.projects = 1
      }
    } catch (e) {
      debug.error = { step: 'db_insert', error: String(e), stack: (e as Error).stack }
      throw e
    }

    return ApiResponse.success({
      message: 'Debug sync completed',
      debug,
    })
  } catch (error) {
    return ApiResponse.success({
      message: 'Debug sync failed',
      debug,
      finalError: String(error),
    })
  }
}