import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { labelId } = body
    
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Get the specific label first
    const labelRes = await fetch(`https://api.todoist.com/api/v1/labels/${labelId}`, { headers })
    if (!labelRes.ok) {
      return ApiResponse.error(`Label not found: ${labelRes.statusText}`, 404)
    }
    const label = await labelRes.json()

    // Get first page of tasks to check label format
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    const tasksData = await tasksRes.json()

    // Find tasks with this label
    const tasksWithThisLabel = tasksData.results?.filter((task: any) => 
      task.labels && task.labels.includes(labelId)
    ) || []

    // Check label ID types
    const sampleTask = tasksData.results?.find((task: any) => task.labels && task.labels.length > 0)

    return ApiResponse.success({
      labelInfo: {
        id: label.id,
        name: label.name,
        idType: typeof label.id,
      },
      tasksWithThisLabel: tasksWithThisLabel.length,
      sampleTaskLabels: sampleTask ? {
        labels: sampleTask.labels,
        labelTypes: sampleTask.labels.map((l: any) => typeof l),
        content: sampleTask.content.substring(0, 50)
      } : null,
      debug: {
        searchingFor: labelId,
        searchingForType: typeof labelId,
        totalTasksChecked: tasksData.results?.length || 0
      }
    })
  } catch (error) {
    return ApiResponse.error(String(error), 500)
  }
}