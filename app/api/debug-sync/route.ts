import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { getTodoistClient } from '@/src/lib/todoist-client'

export async function GET(request: NextRequest) {
  const results: any = {
    tasks: null,
    projects: null,
    labels: null,
    errors: [],
  }

  try {
    const client = getTodoistClient()
    
    // Test fetching tasks
    try {
      const tasksResult = await client.getTasks()
      results.tasks = {
        success: true,
        count: tasksResult.results.length,
        hasMore: !!tasksResult.next_cursor,
        sample: tasksResult.results[0],
      }
    } catch (error) {
      results.tasks = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
      results.errors.push(`Tasks: ${error}`)
    }

    // Test fetching projects
    try {
      const projectsResult = await client.getActiveProjects()
      results.projects = {
        success: true,
        count: projectsResult.results.length,
        sample: projectsResult.results[0],
      }
    } catch (error) {
      results.projects = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
      results.errors.push(`Projects: ${error}`)
    }

    // Test fetching labels
    try {
      const labelsResult = await client.getLabels()
      results.labels = {
        success: true,
        count: labelsResult.results.length,
        sample: labelsResult.results[0],
      }
    } catch (error) {
      results.labels = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      }
      results.errors.push(`Labels: ${error}`)
    }

    return ApiResponse.success({
      message: 'Debug sync test completed',
      results,
      hasErrors: results.errors.length > 0,
    })
  } catch (error) {
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Unknown error',
      500
    )
  }
}