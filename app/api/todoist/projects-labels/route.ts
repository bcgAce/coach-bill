import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Fetch all projects and labels with pagination
    const allProjects: any[] = []
    const allLabels: any[] = []

    // Fetch all projects (handling pagination)
    let projectsCursor: string | null = null
    do {
      const projectsUrl = projectsCursor 
        ? `https://api.todoist.com/api/v1/projects?cursor=${projectsCursor}`
        : 'https://api.todoist.com/api/v1/projects'
      
      const projectsRes = await fetch(projectsUrl, { headers })
      if (!projectsRes.ok) throw new Error(`Projects API failed: ${projectsRes.statusText}`)
      
      const projectsData = await projectsRes.json()
      if (projectsData.results) {
        allProjects.push(...projectsData.results)
      }
      projectsCursor = projectsData.next_cursor
    } while (projectsCursor)

    // Fetch all labels (handling pagination)
    let labelsCursor: string | null = null
    do {
      const labelsUrl = labelsCursor
        ? `https://api.todoist.com/api/v1/labels?cursor=${labelsCursor}`
        : 'https://api.todoist.com/api/v1/labels'
      
      const labelsRes = await fetch(labelsUrl, { headers })
      if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
      
      const labelsData = await labelsRes.json()
      if (labelsData.results) {
        allLabels.push(...labelsData.results)
      }
      labelsCursor = labelsData.next_cursor
    } while (labelsCursor)

    // Sort projects by parent hierarchy and labels by order
    allProjects.sort((a, b) => {
      // Root projects first
      if (!a.parent_id && b.parent_id) return -1
      if (a.parent_id && !b.parent_id) return 1
      // Then by order
      return (a.child_order || 0) - (b.child_order || 0)
    })

    allLabels.sort((a, b) => (a.order || 0) - (b.order || 0))

    return ApiResponse.success({
      projects: allProjects,
      labels: allLabels,
      counts: {
        projects: allProjects.length,
        labels: allLabels.length,
      }
    })
  } catch (error) {
    console.error('Failed to fetch projects and labels:', error)
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Failed to fetch projects and labels',
      500
    )
  }
}