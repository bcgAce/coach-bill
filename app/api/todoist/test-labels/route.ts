import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Get labels first
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
    const labelsData = await labelsRes.json()

    // Get tasks and check their labels
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    const tasksData = await tasksRes.json()

    // Find tasks with labels
    const tasksWithLabels = tasksData.results?.filter((task: any) => 
      task.labels && task.labels.length > 0
    ) || []

    // Create label map
    const labelMap = new Map()
    labelsData.results?.forEach((label: any) => {
      labelMap.set(label.id, label.name)
    })

    return ApiResponse.success({
      labels: labelsData.results?.map((l: any) => ({
        id: l.id,
        name: l.name,
        idType: typeof l.id
      })),
      tasksWithLabels: tasksWithLabels.slice(0, 10).map((task: any) => ({
        content: task.content.substring(0, 50) + '...',
        labels: task.labels,
        labelTypes: task.labels.map((l: any) => typeof l),
        labelNames: task.labels.map((labelId: any) => 
          labelMap.get(labelId) || labelMap.get(String(labelId)) || 'Unknown'
        )
      })),
      summary: {
        totalLabels: labelsData.results?.length || 0,
        totalTasks: tasksData.results?.length || 0,
        tasksWithLabels: tasksWithLabels.length
      }
    })
  } catch (error) {
    return ApiResponse.error(String(error), 500)
  }
}