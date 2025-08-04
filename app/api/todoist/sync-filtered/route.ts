import { NextRequest } from 'next/server'
import { ApiResponse } from '@/src/lib/api-response'
import { db } from '@/src/lib/db'
import { tasks, projects, labels, syncTokens } from '@/src/db/schema/tasks'
import { eq } from 'drizzle-orm'

const USER_ID = 'default-user'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { projectIds = [], labelIds = [] } = body

    if (projectIds.length === 0 && labelIds.length === 0) {
      return ApiResponse.error('Please select at least one project or label to sync', 400)
    }

    console.log('Sync request:', { 
      projectIds, 
      projectIdTypes: projectIds.map(id => typeof id),
      labelIds, 
      labelIdTypes: labelIds.map(id => typeof id)
    })

    const headers = {
      'Authorization': `Bearer ${process.env.TODOIST_API_KEY}`,
    }

    // First, sync the selected projects
    if (projectIds.length > 0) {
      const projectsToSync: any[] = []
      let projectsCursor: string | null = null
      
      do {
        const projectsUrl = projectsCursor 
          ? `https://api.todoist.com/api/v1/projects?cursor=${projectsCursor}`
          : 'https://api.todoist.com/api/v1/projects'
        
        const projectsRes = await fetch(projectsUrl, { headers })
        if (!projectsRes.ok) throw new Error(`Projects API failed: ${projectsRes.statusText}`)
        
        const projectsData = await projectsRes.json()
        if (projectsData.results) {
          // Filter only selected projects
          const filtered = projectsData.results.filter((p: any) => projectIds.includes(p.id))
          projectsToSync.push(...filtered)
        }
        projectsCursor = projectsData.next_cursor
      } while (projectsCursor)

      // Insert selected projects
      for (const project of projectsToSync) {
        await db
          .insert(projects)
          .values({
            id: project.id,
            userId: USER_ID,
            name: project.name,
            color: project.color,
            parentId: project.parent_id || null,
            order: project.child_order || 0,
            commentCount: 0,
            isShared: project.is_shared || false,
            isFavorite: project.is_favorite || false,
            isInboxProject: project.is_inbox_project || false,
            isTeamInbox: project.is_team_inbox || false,
            url: `https://todoist.com/app/project/${project.id}`,
            viewStyle: project.view_style || 'list',
          })
          .onConflictDoUpdate({
            target: projects.id,
            set: {
              name: project.name,
              color: project.color,
              parentId: project.parent_id || null,
              order: project.child_order || 0,
              isShared: project.is_shared || false,
              isFavorite: project.is_favorite || false,
              viewStyle: project.view_style || 'list',
              updatedAt: new Date(),
              lastSyncedAt: new Date(),
            },
          })
      }
    }

    // Sync the selected labels
    if (labelIds.length > 0) {
      const labelsToSync: any[] = []
      let labelsCursor: string | null = null
      
      do {
        const labelsUrl = labelsCursor
          ? `https://api.todoist.com/api/v1/labels?cursor=${labelsCursor}`
          : 'https://api.todoist.com/api/v1/labels'
        
        const labelsRes = await fetch(labelsUrl, { headers })
        if (!labelsRes.ok) throw new Error(`Labels API failed: ${labelsRes.statusText}`)
        
        const labelsData = await labelsRes.json()
        if (labelsData.results) {
          // Filter only selected labels
          const filtered = labelsData.results.filter((l: any) => labelIds.includes(l.id))
          labelsToSync.push(...filtered)
        }
        labelsCursor = labelsData.next_cursor
      } while (labelsCursor)

      // Insert selected labels
      for (const label of labelsToSync) {
        await db
          .insert(labels)
          .values({
            id: label.id,
            userId: USER_ID,
            name: label.name,
            color: label.color,
            order: label.order || 0,
            isFavorite: label.is_favorite || false,
          })
          .onConflictDoUpdate({
            target: labels.id,
            set: {
              name: label.name,
              color: label.color,
              order: label.order || 0,
              isFavorite: label.is_favorite || false,
              updatedAt: new Date(),
              lastSyncedAt: new Date(),
            },
          })
      }
    }

    // Now fetch all tasks that match the selected projects or labels
    const allMatchingTasks: any[] = []
    let tasksCursor: string | null = null
    let pageCount = 0
    let totalTasksChecked = 0
    
    console.log('Starting task fetch with filters:', { projectIds, labelIds })
    
    do {
      const tasksUrl = tasksCursor
        ? `https://api.todoist.com/api/v1/tasks?cursor=${tasksCursor}`
        : 'https://api.todoist.com/api/v1/tasks'
      
      const tasksRes = await fetch(tasksUrl, { headers })
      if (!tasksRes.ok) throw new Error(`Tasks API failed: ${tasksRes.statusText}`)
      
      const tasksData = await tasksRes.json()
      if (tasksData.results) {
        totalTasksChecked += tasksData.results.length
        
        // Filter tasks that belong to selected projects or have selected labels
        const filtered = tasksData.results.filter((task: any) => {
          // If only labels are selected (no projects), show all tasks with those labels
          if (projectIds.length === 0 && labelIds.length > 0) {
            if (!task.labels || task.labels.length === 0) return false
            
            return task.labels.some((taskLabelId: any) => {
              // Convert both to strings for comparison
              const taskLabelStr = String(taskLabelId)
              const matches = labelIds.some(selectedId => String(selectedId) === taskLabelStr)
              
              if (matches && pageCount === 0) {
                console.log(`Label match found! Task: "${task.content.substring(0, 30)}..." has label ${taskLabelId}`)
              }
              return matches
            })
          }
          
          // If only projects are selected (no labels), show all tasks in those projects
          if (projectIds.length > 0 && labelIds.length === 0) {
            return projectIds.includes(task.project_id)
          }
          
          // If both are selected, show tasks that match EITHER condition
          const inSelectedProject = projectIds.includes(task.project_id)
          const hasSelectedLabel = task.labels?.some((taskLabelId: any) => {
            const taskLabelStr = String(taskLabelId)
            return labelIds.some(selectedId => String(selectedId) === taskLabelStr)
          })
          return inSelectedProject || hasSelectedLabel
        })
        
        allMatchingTasks.push(...filtered)
        
        // Log debug info
        if (pageCount === 0) {
          console.log(`Page ${pageCount + 1}: Checked ${tasksData.results.length} tasks, found ${filtered.length} matches`)
        }
      }
      
      tasksCursor = tasksData.next_cursor
      pageCount++
      
      // Safety limit to prevent infinite loops
      if (pageCount > 50) {
        console.warn('Reached page limit of 50, stopping pagination')
        break
      }
    } while (tasksCursor)
    
    console.log(`Pagination complete: Checked ${totalTasksChecked} tasks across ${pageCount} pages, found ${allMatchingTasks.length} matching tasks`)

    // Insert all matching tasks
    for (const task of allMatchingTasks) {
      await db
        .insert(tasks)
        .values({
          id: task.id,
          userId: USER_ID,
          projectId: task.project_id,
          sectionId: task.section_id,
          content: task.content,
          description: task.description || '',
          commentCount: 0,
          isCompleted: task.checked || false,
          order: task.child_order || 0,
          priority: task.priority || 1,
          due: task.due,
          url: `https://todoist.com/app/task/${task.id}`,
          todoistCreatedAt: new Date(task.added_at || Date.now()),
          creatorId: task.user_id,
          assigneeId: task.responsible_uid,
          assignerId: task.assigned_by_uid,
          labels: task.labels || [],
          syncId: null,
          completedAt: task.completed_at ? new Date(task.completed_at) : null,
        })
        .onConflictDoUpdate({
          target: tasks.id,
          set: {
            projectId: task.project_id,
            sectionId: task.section_id,
            content: task.content,
            description: task.description || '',
            isCompleted: task.checked || false,
            order: task.child_order || 0,
            priority: task.priority || 1,
            due: task.due,
            assigneeId: task.responsible_uid,
            assignerId: task.assigned_by_uid,
            labels: task.labels || [],
            completedAt: task.completed_at ? new Date(task.completed_at) : null,
            updatedAt: new Date(),
            lastSyncedAt: new Date(),
          },
        })
    }

    // Update sync timestamp
    await db
      .insert(syncTokens)
      .values({
        userId: USER_ID,
        syncToken: new Date().toISOString(),
      })
      .onConflictDoUpdate({
        target: syncTokens.userId,
        set: {
          syncToken: new Date().toISOString(),
          updatedAt: new Date(),
          lastSyncedAt: new Date(),
        },
      })

    console.log(`Synced ${allMatchingTasks.length} tasks matching the filter criteria`)
    
    return ApiResponse.success({
      message: 'Filtered sync completed successfully',
      synced: {
        tasks: allMatchingTasks.length,
        projects: projectIds.length,
        labels: labelIds.length,
      }
    })
  } catch (error) {
    console.error('Filtered sync error:', error)
    return ApiResponse.error(
      error instanceof Error ? error.message : 'Failed to sync selected items',
      500
    )
  }
}