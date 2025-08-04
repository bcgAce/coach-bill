import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { getTodoistClient } from '@/src/lib/todoist-client'

export async function GET(request: NextRequest) {
  try {
    const client = getTodoistClient()
    const result = await client.getTasks()
    
    return ApiResponse.success({
      message: 'Todoist API working correctly',
      taskCount: result.results.length,
      hasNextCursor: !!result.next_cursor,
      sampleTask: result.results[0] || null,
    })
  } catch (error) {
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Unknown error',
      500
    )
  }
}