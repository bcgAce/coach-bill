import React, { useState } from 'react'
import type { Task } from '@/src/hooks/use-tasks'

interface TaskItemProps {
  task: Task
  onToggleComplete?: (taskId: string) => void
}

const priorityColors = {
  1: 'border-gray-300',
  2: 'border-blue-400',
  3: 'border-orange-400',
  4: 'border-red-500',
}

const priorityLabels = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Urgent',
}

export function TaskItem({ task, onToggleComplete }: TaskItemProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const formatDueDate = (due: any) => {
    if (!due || !due.date) return null
    
    const date = new Date(due.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow'
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      })
    }
  }

  const dueDate = formatDueDate(task.due)
  const isOverdue = task.due?.date && new Date(task.due.date) < new Date() && !task.isCompleted

  return (
    <div
      data-testid="task-item"
      className={`
        group relative p-4 bg-white dark:bg-gray-800 rounded-xl
        border-l-4 ${priorityColors[task.priority as keyof typeof priorityColors]}
        hover:shadow-xl hover:scale-[1.02] transition-all duration-300 ease-out
        ${task.isCompleted ? 'opacity-60' : ''}
        ${isExpanded ? 'shadow-2xl scale-[1.02]' : 'shadow-md'}
        animate-slide-in
      `}
    >
      <div className="flex items-start gap-3">
      <input
        type="checkbox"
        checked={task.isCompleted}
        onChange={() => onToggleComplete?.(task.id)}
        className="mt-1 h-5 w-5 rounded-md border-2 border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all cursor-pointer"
        data-testid="task-checkbox"
      />
      
      <div className="flex-1 min-w-0">
        <h3 
          className={`text-base font-medium transition-colors ${task.isCompleted ? 'line-through text-gray-500' : 'text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`}
          data-testid="task-content"
        >
          {task.content}
        </h3>
        
        {task.description && (
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400" data-testid="task-description">
            {task.description}
          </p>
        )}
        
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
          {task.project && (
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all hover:scale-105"
              style={{ backgroundColor: `${task.project.color}20`, color: task.project.color }}
              data-testid="task-project"
            >
              <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z" clipRule="evenodd" />
              </svg>
              {task.project.name}
            </span>
          )}
          
          {dueDate && (
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium transition-all hover:scale-105 ${
                isOverdue 
                  ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 ring-1 ring-red-200 dark:ring-red-800' 
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
              }`}
              data-testid="task-due-date"
            >
              <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              {dueDate}
            </span>
          )}
          
          <span
            className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${
              task.priority === 4 ? 'bg-red-100 text-red-700' :
              task.priority === 3 ? 'bg-orange-100 text-orange-700' :
              task.priority === 2 ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`}
            data-testid="task-priority"
          >
            {priorityLabels[task.priority as keyof typeof priorityLabels]}
          </span>
          
          {task.labelDetails.map((label) => (
            <span
              key={label.id}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs"
              style={{ backgroundColor: `${label.color}20`, color: label.color }}
              data-testid="task-label"
            >
              {label.name}
            </span>
          ))}
        </div>
        
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors flex items-center gap-1"
          data-testid="task-expand-button"
        >
          <svg 
            className={`w-3 h-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} 
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
          </svg>
          {isExpanded ? 'Show less' : 'Show more'}
        </button>
      </div>
      
      <button
        onClick={() => window.open(`https://todoist.com/app/task/${task.id}`, '_blank')}
        className="ml-2 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-all opacity-0 group-hover:opacity-100"
        title="Open in Todoist"
        data-testid="task-todoist-link"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </button>
    </div>
    
    {isExpanded && (
      <div className="mt-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 animate-fade-in" data-testid="task-details">
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="font-medium text-gray-500 dark:text-gray-400">Task ID</dt>
            <dd className="text-gray-900 dark:text-gray-100 font-mono text-xs">{task.id}</dd>
          </div>
          {task.project && (
            <div>
              <dt className="font-medium text-gray-500 dark:text-gray-400">Project</dt>
              <dd className="text-gray-900 dark:text-gray-100">{task.project.name}</dd>
            </div>
          )}
          <div>
            <dt className="font-medium text-gray-500 dark:text-gray-400">Created</dt>
            <dd className="text-gray-900 dark:text-gray-100">
              {new Date(task.createdAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </dd>
          </div>
          {task.due && (
            <div>
              <dt className="font-medium text-gray-500 dark:text-gray-400">Due</dt>
              <dd className="text-gray-900 dark:text-gray-100">
                {task.due.date} {task.due.string && `(${task.due.string})`}
              </dd>
            </div>
          )}
          {task.labels && task.labels.length > 0 && (
            <div>
              <dt className="font-medium text-gray-500 dark:text-gray-400">Label IDs</dt>
              <dd className="text-gray-900 dark:text-gray-100">{task.labels.join(', ')}</dd>
            </div>
          )}
        </dl>
      </div>
    )}
  </div>
  )
}