import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Fetch first page of tasks to inspect label structure
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    
    const tasksData = await tasksRes.json()
    
    // Find tasks with labels and inspect the structure
    const tasksWithLabels = tasksData.results?.filter((task: any) => task.labels && task.labels.length > 0) || []
    
    return ApiResponse.success({
      totalTasks: tasksData.results?.length || 0,
      tasksWithLabels: tasksWithLabels.length,
      sampleTasksWithLabels: tasksWithLabels.slice(0, 5).map((task: any) => ({
        id: task.id,
        content: task.content,
        labels: task.labels,
        labelType: typeof task.labels[0] // Check if labels are strings or numbers
      }))
    })
  } catch (error) {
    return ApiResponse.error(String(error), 500)
  }
}