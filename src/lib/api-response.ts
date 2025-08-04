import { NextResponse } from 'next/server'
import { z } from 'zod'

export class ApiResponse {
  static success<T>(data: T, status = 200) {
    return NextResponse.json({ success: true, data }, { status })
  }

  static error(message: string, status = 500, details?: unknown) {
    const error = {
      success: false,
      error: message,
      ...(process.env.NODE_ENV === 'development' && details && { details }),
      timestamp: new Date().toISOString(),
    }

    if (process.env.NODE_ENV === 'development') {
      console.error(`[API Error ${status}]:`, message, details)
    }

    return NextResponse.json(error, { status })
  }

  static validationError(error: z.ZodError) {
    return this.error('Validation failed', 400, error.issues)
  }
}

export async function withErrorHandling<T extends Request>(
  handler: (request: T) => Promise<Response>
) {
  return async (request: T) => {
    try {
      return await handler(request)
    } catch (error) {
      if (error instanceof z.ZodError) {
        return ApiResponse.validationError(error)
      }

      const message = error instanceof Error ? error.message : 'Internal server error'
      return ApiResponse.error(message, 500, error)
    }
  }
}