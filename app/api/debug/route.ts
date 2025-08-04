import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks } from '@/src/db/schema/tasks'

export async function GET(request: NextRequest) {
  try {
    // Try a simple query
    const result = await db.select().from(tasks).limit(1)
    
    return ApiResponse.success({
      message: 'Database connection successful',
      taskCount: result.length,
    })
  } catch (error) {
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Unknown database error',
      500
    )
  }
}