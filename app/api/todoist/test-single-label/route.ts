import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  try {
    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // Get all labels first
    const labelsRes = await fetch('https://api.todoist.com/api/v1/labels', { headers })
    if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
    const labelsData = await labelsRes.json()

    // Get first label
    const firstLabel = labelsData.results?.[0]
    if (!firstLabel) return ApiResponse.error('No labels found', 404)

    // Get ALL tasks (with pagination)
    let allTasks: any[] = []
    let cursor: string | null = null
    let pageCount = 0
    
    do {
      const url = cursor 
        ? `https://api.todoist.com/api/v1/tasks?cursor=${cursor}`
        : 'https://api.todoist.com/api/v1/tasks'
      
      const tasksRes = await fetch(url, { headers })
      if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
      
      const tasksData = await tasksRes.json()
      if (tasksData.results) {
        allTasks.push(...tasksData.results)
      }
      cursor = tasksData.next_cursor
      pageCount++
    } while (cursor && pageCount < 10) // Limit to 10 pages for safety

    // Find tasks with the first label using various matching methods
    const labelId = firstLabel.id
    const tasksWithFirstLabel = allTasks.filter(task => {
      if (!task.labels || task.labels.length === 0) return false
      
      return task.labels.some((taskLabel: any) => {
        // Try every possible comparison
        const matches = 
          taskLabel === labelId ||
          taskLabel === String(labelId) ||
          taskLabel === Number(labelId) ||
          String(taskLabel) === String(labelId) ||
          Number(taskLabel) === Number(labelId)
        
        if (matches) {
          console.log(`Match! Task label: ${taskLabel} (${typeof taskLabel}) === Label ID: ${labelId} (${typeof labelId})`)
        }
        return matches
      })
    })

    // Also try with label name
    const tasksWithLabelName = allTasks.filter(task => {
      if (!task.labels || task.labels.length === 0) return false
      return task.labels.includes(firstLabel.name)
    })

    return ApiResponse.success({
      testLabel: {
        id: firstLabel.id,
        name: firstLabel.name,
        idType: typeof firstLabel.id,
        color: firstLabel.color
      },
      totalTasksChecked: allTasks.length,
      pagesChecked: pageCount,
      tasksWithAnyLabels: allTasks.filter(t => t.labels && t.labels.length > 0).length,
      matchingByID: tasksWithFirstLabel.length,
      matchingByName: tasksWithLabelName.length,
      sampleTasksWithLabels: allTasks
        .filter(t => t.labels && t.labels.length > 0)
        .slice(0, 5)
        .map(task => ({
          content: task.content.substring(0, 40) + '...',
          labels: task.labels,
          labelDetails: task.labels.map((l: any) => `${JSON.stringify(l)} (${typeof l})`)
        }))
    })
  } catch (error) {
    console.error('Test error:', error)
    return ApiResponse.error(String(error), 500)
  }
}