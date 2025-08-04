import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  const headers = {
    'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
  }

  try {
    // Check first page of each to see if there's more
    const [tasksRes, projectsRes, labelsRes] = await Promise.all([
      fetch('https://api.todoist.com/api/v1/tasks', { headers }),
      fetch('https://api.todoist.com/api/v1/projects', { headers }),
      fetch('https://api.todoist.com/api/v1/labels', { headers }),
    ])

    const [tasksData, projectsData, labelsData] = await Promise.all([
      tasksRes.json(),
      projectsRes.json(),
      labelsRes.json(),
    ])

    // Count all pages
    let totalTasks = tasksData.results?.length || 0
    let totalProjects = projectsData.results?.length || 0
    let totalLabels = labelsData.results?.length || 0

    let tasksCursor = tasksData.next_cursor
    let projectsCursor = projectsData.next_cursor
    let labelsCursor = labelsData.next_cursor

    // Count remaining pages for tasks
    while (tasksCursor) {
      const res = await fetch(`https://api.todoist.com/api/v1/tasks?cursor=${tasksCursor}`, { headers })
      const data = await res.json()
      totalTasks += data.results?.length || 0
      tasksCursor = data.next_cursor
    }

    // Count remaining pages for projects
    while (projectsCursor) {
      const res = await fetch(`https://api.todoist.com/api/v1/projects?cursor=${projectsCursor}`, { headers })
      const data = await res.json()
      totalProjects += data.results?.length || 0
      projectsCursor = data.next_cursor
    }

    return ApiResponse.success({
      totals: {
        tasks: totalTasks,
        projects: totalProjects,
        labels: totalLabels,
      },
      hasMore: {
        tasks: !!tasksData.next_cursor,
        projects: !!projectsData.next_cursor,
        labels: !!labelsData.next_cursor,
      },
      message: `You have ${totalTasks} total tasks, ${totalProjects} projects, and ${totalLabels} labels in Todoist`,
    })
  } catch (error) {
    return ApiResponse.error(String(error), 500)
  }
}