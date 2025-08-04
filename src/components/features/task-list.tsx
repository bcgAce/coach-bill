'use client'

import React, { useState } from 'react'
import { TaskItem } from '@/src/components/ui/task-item'
import { useTasks } from '@/src/hooks/use-tasks'

export function TaskList() {
  const [showCompleted, setShowCompleted] = useState(false)
  const { tasks, isLoading, error, syncTasks, hasLoadedOnce } = useTasks({ showCompleted })

  const handleToggleComplete = async (taskId: string) => {
    // For now, just log. We'll implement the actual toggle later
    console.log('Toggle task:', taskId)
  }

  // Don't show error on initial load
  if (error && hasLoadedOnce) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg" data-testid="error-message">
        <p className="text-red-700 dark:text-red-300">Error: {error}</p>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm text-red-600 dark:text-red-400">Details</summary>
          <pre className="mt-2 text-xs whitespace-pre-wrap">{error}</pre>
        </details>
        <button
          onClick={syncTasks}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          data-testid="retry-button"
        >
          Retry Sync
        </button>
      </div>
    )
  }

  const incompleteTasks = tasks.filter(task => !task.isCompleted)
  const completedTasks = tasks.filter(task => task.isCompleted)

  return (
    <div className="space-y-6" data-testid="task-list">
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent">
          Your Tasks
        </h2>
        
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-gray-900 dark:hover:text-gray-100 transition-colors">
            <input
              type="checkbox"
              checked={showCompleted}
              onChange={(e) => setShowCompleted(e.target.checked)}
              className="rounded-md border-2 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all cursor-pointer"
              data-testid="show-completed-checkbox"
            />
            Show completed
          </label>
          
          <div className="flex items-center gap-2">
            <a
              href="/sync"
              className="px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:shadow-lg hover:scale-105"
              data-testid="selective-sync-link"
            >
              <svg className="w-4 h-4 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Selective Sync
            </a>
            <button
              onClick={syncTasks}
              disabled={isLoading}
              className={`
                px-4 py-2 rounded-lg text-sm font-medium transition-all
                ${isLoading 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-lg hover:scale-105'
                }
              `}
              data-testid="sync-button"
            >
              {isLoading ? 'Syncing...' : 'Sync All'}
            </button>
          </div>
        </div>
      </div>

      {isLoading && tasks.length === 0 ? (
        <div className="flex items-center justify-center py-12" data-testid="loading-spinner">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          {!hasLoadedOnce ? (
            <div className="text-center py-12" data-testid="welcome-state">
              <div className="max-w-md mx-auto">
                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3">
                  Welcome to Coach Bill!
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Connect your Todoist account to start managing your tasks.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href="/sync"
                    className="px-6 py-3 rounded-lg text-base font-medium transition-colors border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    data-testid="welcome-selective-sync-link"
                  >
                    Choose What to Sync
                  </a>
                  <button
                    onClick={syncTasks}
                    disabled={isLoading}
                    className={`
                      px-6 py-3 rounded-lg text-base font-medium transition-colors
                      ${isLoading 
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed' 
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg hover:shadow-xl'
                      }
                    `}
                    data-testid="welcome-sync-button"
                  >
                    {isLoading ? (
                      <span className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Syncing All...
                      </span>
                    ) : (
                      'Sync All Tasks'
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : incompleteTasks.length === 0 && !showCompleted ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400" data-testid="empty-state">
              <p className="text-lg">No active tasks found.</p>
              <p className="mt-2">Create some tasks in Todoist and sync again.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {incompleteTasks.map((task, index) => (
                <div
                  key={task.id}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="animate-slide-in"
                >
                  <TaskItem
                    task={task}
                    onToggleComplete={handleToggleComplete}
                  />
                </div>
              ))}
              
              {showCompleted && completedTasks.length > 0 && (
                <>
                  <div className="pt-8 pb-3 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 flex items-center gap-2">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Completed ({completedTasks.length})
                    </h3>
                  </div>
                  {completedTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggleComplete={handleToggleComplete}
                    />
                  ))}
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}