import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    // Test if we can even reach this endpoint
    return Response.json({
      success: true,
      message: 'Direct test works',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return Response.json({
      success: false,
      error: String(error),
    }, { status: 500 })
  }
}