import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'

export async function GET(request: NextRequest) {
  // Check environment variables
  const checks = {
    DATABASE_URL: !!process.env.DATABASE_URL,
    TODOIST_API_KEY: !!process.env.TODOIST_API_KEY,
    TODOIST_API_KEY_LENGTH: process.env.TODOIST_API_KEY?.length || 0,
  }

  // Try a simple Todoist API call
  let todoistCheck = false
  let todoistError = null
  
  if (process.env.TODOIST_API_KEY) {
    try {
      const response = await fetch('https://api.todoist.com/api/v1/projects', {
        headers: {
          'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
        },
      })
      todoistCheck = response.ok
      if (!response.ok) {
        todoistError = `Status: ${response.status} ${response.statusText}`
      }
    } catch (error) {
      todoistError = error instanceof Error ? error.message : 'Unknown error'
    }
  }

  return ApiResponse.success({
    environment: checks,
    todoist: {
      apiCallSuccess: todoistCheck,
      error: todoistError,
    },
  })
}