import { z } from 'zod'
import { 
  todoistTaskSchema, 
  todoistProjectSchema,
  todoistLabelSchema,
  todoistSyncResponseSchema,
  todoistPaginatedTasksSchema,
  todoistPaginatedProjectsSchema,
  todoistPaginatedLabelsSchema,
  type TodoistTask,
  type TodoistProject,
  type TodoistLabel,
  type TodoistSyncResponse,
  type TodoistPaginatedTasks,
  type TodoistPaginatedProjects,
  type TodoistPaginatedLabels
} from './todoist-types'

export class TodoistClient {
  private apiKey: string
  private baseUrl = 'https://api.todoist.com/sync/v9'
  private restBaseUrl = 'https://api.todoist.com/api/v1'

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('Todoist API key is required')
    }
    this.apiKey = apiKey
  }

  private async makeRequest<T>(
    url: string,
    options: RequestInit & { 
      schema: z.ZodSchema<T>,
      isSync?: boolean 
    }
  ): Promise<T> {
    const { schema, isSync = false, ...fetchOptions } = options
    
    const response = await fetch(url, {
      ...fetchOptions,
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
        ...(isSync ? {
          'Content-Type': 'application/x-www-form-urlencoded',
        } : {
          'Content-Type': 'application/json',
        }),
        ...fetchOptions.headers,
      },
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Todoist API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    return schema.parse(data)
  }

  async sync(syncToken: string = '*'): Promise<TodoistSyncResponse> {
    const params = new URLSearchParams({
      sync_token: syncToken,
      resource_types: '["all"]',
    })

    return this.makeRequest(`${this.baseUrl}/sync`, {
      method: 'POST',
      body: params,
      schema: todoistSyncResponseSchema,
      isSync: true,
    })
  }

  async getTasks(): Promise<TodoistPaginatedTasks> {
    return this.makeRequest(`${this.restBaseUrl}/tasks`, {
      method: 'GET',
      schema: todoistPaginatedTasksSchema,
    })
  }

  async getActiveProjects(): Promise<TodoistPaginatedProjects> {
    return this.makeRequest(`${this.restBaseUrl}/projects`, {
      method: 'GET',
      schema: todoistPaginatedProjectsSchema,
    })
  }

  async getLabels(): Promise<TodoistPaginatedLabels> {
    return this.makeRequest(`${this.restBaseUrl}/labels`, {
      method: 'GET',
      schema: todoistPaginatedLabelsSchema,
    })
  }

  async getTask(taskId: string): Promise<TodoistTask> {
    return this.makeRequest(`${this.restBaseUrl}/tasks/${taskId}`, {
      method: 'GET',
      schema: todoistTaskSchema,
    })
  }

  async updateTask(taskId: string, updates: Partial<TodoistTask>): Promise<TodoistTask> {
    return this.makeRequest(`${this.restBaseUrl}/tasks/${taskId}`, {
      method: 'POST',
      body: JSON.stringify(updates),
      schema: todoistTaskSchema,
    })
  }

  async completeTask(taskId: string): Promise<void> {
    await fetch(`${this.restBaseUrl}/tasks/${taskId}/close`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    })
  }

  async reopenTask(taskId: string): Promise<void> {
    await fetch(`${this.restBaseUrl}/tasks/${taskId}/reopen`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.apiKey}`,
      },
    })
  }
}

// Singleton instance helper
let todoistClient: TodoistClient | null = null

export function getTodoistClient(): TodoistClient {
  if (!todoistClient) {
    const apiKey = process.env.TODOIST_API_KEY
    if (!apiKey) {
      throw new Error('TODOIST_API_KEY environment variable is not set')
    }
    todoistClient = new TodoistClient(apiKey)
  }
  return todoistClient
}