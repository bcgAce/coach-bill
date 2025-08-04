import { useState, useCallback } from 'react'
import { z } from 'zod'

const taskResponseSchema = z.object({
  success: z.boolean(),
  data: z.object({
    tasks: z.array(z.object({
      id: z.string(),
      content: z.string(),
      description: z.string(),
      priority: z.number(),
      isCompleted: z.boolean(),
      due: z.any().nullable(),
      labels: z.array(z.string()),
      project: z.object({
        id: z.string(),
        name: z.string(),
        color: z.string(),
      }).nullable(),
      labelDetails: z.array(z.object({
        id: z.string(),
        name: z.string(),
        color: z.string(),
      })),
    })),
    total: z.number(),
  }),
})

type TaskResponse = z.infer<typeof taskResponseSchema>
export type Task = TaskResponse['data']['tasks'][0]

interface UseTasksOptions {
  projectId?: string
  showCompleted?: boolean
}

export function useTasks(options: UseTasksOptions = {}) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(false) // Start with false
  const [error, setError] = useState<string | null>(null)
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false)

  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)

      const params = new URLSearchParams()
      if (options.projectId) {
        params.append('projectId', options.projectId)
      }
      if (options.showCompleted !== undefined) {
        params.append('showCompleted', String(options.showCompleted))
      }

      const response = await fetch(`/api/tasks?${params}`)
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to fetch tasks: ${response.statusText}. ${errorText}`)
      }

      const data = await response.json()
      const validated = taskResponseSchema.parse(data)
      setTasks(validated.data.tasks)
      setHasLoadedOnce(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch tasks')
      console.error('Error fetching tasks:', err)
    } finally {
      setIsLoading(false)
    }
  }, [options.projectId, options.showCompleted])

  const syncTasks = async () => {
    try {
      setIsLoading(true)
      setError(null)

      const response = await fetch('/api/todoist/sync')
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Failed to sync with Todoist: ${response.statusText}. ${errorText}`)
      }

      // After sync, fetch tasks from our database
      await fetchTasks()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sync tasks')
      console.error('Error syncing tasks:', err)
      setIsLoading(false)
    }
  }

  return {
    tasks,
    isLoading,
    error,
    syncTasks,
    fetchTasks,
    hasLoadedOnce,
  }
}