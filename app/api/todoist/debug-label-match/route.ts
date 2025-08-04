import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { labelIds } = body
    
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Get all labels
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
    const labelsData = await labelsRes.json()

    // Get tasks
    const tasksRes = await fetch('https://api.todoist.com/api/v1/tasks', { headers })
    if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
    const tasksData = await tasksRes.json()

    // Find matching labels
    const selectedLabels = labelsData.results?.filter((label: any) => 
      labelIds.includes(label.id) || labelIds.includes(String(label.id))
    ) || []

    // Find tasks with ANY labels
    const tasksWithLabels = tasksData.results?.filter((task: any) => 
      task.labels && task.labels.length > 0
    ) || []

    // Try different matching strategies
    const matchingTasks = tasksWithLabels.filter((task: any) => {
      return task.labels.some((taskLabel: any) => {
        const matches = labelIds.some((selectedId: any) => {
          // Try all possible comparisons
          const directMatch = taskLabel === selectedId
          const stringMatch = String(taskLabel) === String(selectedId)
          const numberMatch = Number(taskLabel) === Number(selectedId)
          
          if (directMatch || stringMatch || numberMatch) {
            console.log(`Match found! Task label: ${taskLabel} (${typeof taskLabel}) === Selected: ${selectedId} (${typeof selectedId})`)
            return true
          }
          return false
        })
        return matches
      })
    })

    return ApiResponse.success({
      debug: {
        selectedLabelIds: labelIds,
        selectedLabelIdTypes: labelIds.map((id: any) => typeof id),
        selectedLabelsFromAPI: selectedLabels.map((l: any) => ({
          id: l.id,
          name: l.name,
          idType: typeof l.id
        })),
        totalTasksChecked: tasksData.results?.length || 0,
        tasksWithAnyLabels: tasksWithLabels.length,
        matchingTasksCount: matchingTasks.length,
        sampleTasksWithLabels: tasksWithLabels.slice(0, 3).map((task: any) => ({
          content: task.content.substring(0, 30) + '...',
          labels: task.labels,
          labelTypes: task.labels.map((l: any) => `${l} (${typeof l})`)
        })),
        matchingTasks: matchingTasks.slice(0, 3).map((task: any) => ({
          content: task.content.substring(0, 30) + '...',
          labels: task.labels
        }))
      }
    })
  } catch (error) {
    console.error('Debug error:', error)
    return ApiResponse.error(String(error), 500)
  }
}