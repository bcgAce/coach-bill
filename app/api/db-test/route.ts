import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { projects, tasks, labels } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

const USER_ID = 'default-user'

export async function GET(request: NextRequest) {
  const results = {
    write: { success: false, error: null as any, id: null as any },
    read: { success: false, count: 0, data: null as any },
    update: { success: false, error: null as any },
    environment: {
      DATABASE_URL: !!process.env.DATABASE_URL,
      URL_PREVIEW: process.env.DATABASE_URL?.substring(0, 50) + '...',
    },
  }

  try {
    // Test 1: Simple write
    const testId = `test-${Date.now()}`
    try {
      await db
        .insert(projects)
        .values({
          id: testId,
          userId: USER_ID,
          name: 'Test Project',
          color: 'blue',
          parentId: null,
          order: 999,
          commentCount: 0,
          isShared: false,
          isFavorite: false,
          isInboxProject: false,
          isTeamInbox: false,
          url: 'https://test.com',
          viewStyle: 'list',
        })
      results.write.success = true
      results.write.id = testId
    } catch (e) {
      results.write.error = String(e)
    }

    // Test 2: Read back
    try {
      const allProjects = await db
        .select()
        .from(projects)
        .where(eq(projects.userId, USER_ID))
      
      results.read.success = true
      results.read.count = allProjects.length
      results.read.data = allProjects.slice(0, 3) // First 3 projects
    } catch (e) {
      results.read.error = String(e)
    }

    // Test 3: Update with conflict
    try {
      await db
        .insert(projects)
        .values({
          id: testId,
          userId: USER_ID,
          name: 'Test Project Updated',
          color: 'red',
          parentId: null,
          order: 999,
          commentCount: 0,
          isShared: false,
          isFavorite: false,
          isInboxProject: false,
          isTeamInbox: false,
          url: 'https://test.com',
          viewStyle: 'list',
        })
        .onConflictDoUpdate({
          target: projects.id,
          set: {
            name: 'Test Project Updated via Conflict',
            color: 'green',
            updatedAt: new Date(),
          },
        })
      results.update.success = true
    } catch (e) {
      results.update.error = String(e)
    }

    // Test 4: Count all data
    const [projectCount, taskCount, labelCount] = await Promise.all([
      db.select().from(projects).then(r => r.length),
      db.select().from(tasks).then(r => r.length),
      db.select().from(labels).then(r => r.length),
    ])

    return ApiResponse.success({
      message: 'Database test completed',
      results,
      counts: {
        projects: projectCount,
        tasks: taskCount,
        labels: labelCount,
      },
    })
  } catch (error) {
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Database test failed',
      500
    )
  }
}