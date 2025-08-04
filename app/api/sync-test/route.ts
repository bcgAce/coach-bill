import { NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  console.log('Sync test endpoint called')
  
  try {
    // Direct test without any imports or dependencies
    const response = await fetch('https://api.todoist.com/api/v1/tasks', {
      headers: {
        'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
      },
    })
    
    console.log('Todoist API response status:', response.status)
    
    if (!response.ok) {
      throw new Error(`Todoist API failed: ${response.status}`)
    }
    
    const data = await response.json()
    console.log('Tasks fetched:', data.results?.length)
    
    return Response.json({
      success: true,
      tasksCount: data.results?.length || 0,
      message: 'Basic sync test passed',
    })
  } catch (error) {
    console.error('Sync test error:', error)
    return Response.json({
      success: false,
      error: String(error),
    }, { status: 500 })
  }
}