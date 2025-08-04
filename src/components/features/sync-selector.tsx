'use client'

import React, { useState, useEffect } from 'react'

interface Project {
  id: string
  name: string
  color: string
  parent_id: string | null
  child_order: number
}

interface Label {
  id: string
  name: string
  color: string
  order: number
}

interface SyncSelectorProps {
  onSync: (selectedProjects: string[], selectedLabels: string[]) => void
  isLoading?: boolean
}

export function SyncSelector({ onSync, isLoading = false }: SyncSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([])
  const [labels, setLabels] = useState<Label[]>([])
  const [selectedProjects, setSelectedProjects] = useState<Set<string>>(new Set())
  const [selectedLabels, setSelectedLabels] = useState<Set<string>>(new Set())
  const [isLoadingData, setIsLoadingData] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProjectsAndLabels()
  }, [])

  const fetchProjectsAndLabels = async () => {
    try {
      setIsLoadingData(true)
      const response = await fetch('/api/todoist/projects-labels')
      if (!response.ok) throw new Error('Failed to fetch projects and labels')
      
      const data = await response.json()
      setProjects(data.data.projects || [])
      setLabels(data.data.labels || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load projects and labels')
    } finally {
      setIsLoadingData(false)
    }
  }

  const toggleProject = (projectId: string) => {
    const newSelected = new Set(selectedProjects)
    if (newSelected.has(projectId)) {
      newSelected.delete(projectId)
    } else {
      newSelected.add(projectId)
    }
    setSelectedProjects(newSelected)
  }

  const toggleLabel = (labelId: string) => {
    const newSelected = new Set(selectedLabels)
    if (newSelected.has(labelId)) {
      newSelected.delete(labelId)
    } else {
      newSelected.add(labelId)
    }
    setSelectedLabels(newSelected)
  }

  const handleSync = () => {
    onSync(Array.from(selectedProjects), Array.from(selectedLabels))
  }

  const debugLabels = async () => {
    if (selectedLabels.size === 0) {
      alert('Please select at least one label first')
      return
    }
    
    try {
      const response = await fetch('/api/todoist/debug-label-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ labelIds: Array.from(selectedLabels) })
      })
      const data = await response.json()
      console.log('Label Debug Info:', data)
      alert(`Check console for debug info. Found ${data.data?.debug?.matchingTasksCount || 0} matching tasks out of ${data.data?.debug?.tasksWithAnyLabels || 0} tasks with labels.`)
    } catch (error) {
      console.error('Debug error:', error)
    }
  }

  const selectAll = () => {
    setSelectedProjects(new Set(projects.map(p => p.id)))
    setSelectedLabels(new Set(labels.map(l => l.id)))
  }

  const selectNone = () => {
    setSelectedProjects(new Set())
    setSelectedLabels(new Set())
  }

  if (isLoadingData) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-950/50 rounded-lg border border-red-200 dark:border-red-800">
        <p className="text-red-700 dark:text-red-300">Error: {error}</p>
      </div>
    )
  }

  // Organize projects by parent
  const rootProjects = projects.filter(p => !p.parent_id)
  const projectsByParent = projects.reduce((acc, p) => {
    if (p.parent_id) {
      if (!acc[p.parent_id]) acc[p.parent_id] = []
      acc[p.parent_id].push(p)
    }
    return acc
  }, {} as Record<string, Project[]>)

  const renderProject = (project: Project, level = 0) => (
    <div key={project.id}>
      <label
        className="flex items-center gap-3 p-2.5 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg cursor-pointer transition-all group"
        style={{ marginLeft: level * 24 + 'px' }}
      >
        <input
          type="checkbox"
          checked={selectedProjects.has(project.id)}
          onChange={() => toggleProject(project.id)}
          className="rounded-md border-2 border-gray-400 dark:border-gray-500 text-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 dark:focus:ring-offset-gray-800 transition-all w-4 h-4"
        />
        <span
          className="inline-block w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: project.color }}
        />
        <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
          {project.name}
        </span>
      </label>
      {projectsByParent[project.id]?.map(child => renderProject(child, level + 1))}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Select Projects and Labels to Sync</h3>
        <div className="flex gap-2">
          <button
            onClick={selectAll}
            className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors px-3 py-1 hover:bg-blue-500/10 rounded-lg"
          >
            Select All
          </button>
          <span className="text-gray-500 dark:text-gray-600">|</span>
          <button
            onClick={selectNone}
            className="text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors px-3 py-1 hover:bg-blue-500/10 rounded-lg"
          >
            Select None
          </button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Projects */}
        <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
          <h4 className="font-medium mb-4 text-gray-900 dark:text-gray-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z" clipRule="evenodd" />
              </svg>
              Projects
            </span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {selectedProjects.size}/{projects.length} selected
            </span>
          </h4>
          <div className="max-h-80 overflow-y-auto space-y-1 custom-scrollbar pr-2">
            {rootProjects.map(project => renderProject(project))}
          </div>
        </div>

        {/* Labels */}
        <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl p-5">
          <h4 className="font-medium mb-4 text-gray-900 dark:text-gray-100 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <svg className="w-5 h-5 text-purple-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M17.707 9.293a1 1 0 010 1.414l-7 7a1 1 0 01-1.414 0l-7-7A1 1 0 012.586 8H17v1a1 1 0 00.707.293z" clipRule="evenodd" />
              </svg>
              Labels
            </span>
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {selectedLabels.size}/{labels.length} selected
            </span>
          </h4>
          <div className="max-h-80 overflow-y-auto space-y-1 custom-scrollbar pr-2">
            {labels.map(label => (
              <label
                key={label.id}
                className="flex items-center gap-3 p-2.5 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-lg cursor-pointer transition-all group"
              >
                <input
                  type="checkbox"
                  checked={selectedLabels.has(label.id)}
                  onChange={() => toggleLabel(label.id)}
                  className="rounded-md border-2 border-gray-400 dark:border-gray-500 text-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 dark:focus:ring-offset-gray-800 transition-all w-4 h-4"
                />
                <span
                  className="inline-block w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: label.color }}
                />
                <span className="text-sm font-medium text-gray-800 dark:text-gray-200 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                  {label.name}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-4 gap-4">
        <button
          onClick={handleSync}
          disabled={isLoading || (selectedProjects.size === 0 && selectedLabels.size === 0)}
          className={`
            px-8 py-3 rounded-lg font-medium transition-all transform
            ${isLoading || (selectedProjects.size === 0 && selectedLabels.size === 0)
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 hover:shadow-xl hover:scale-105 shadow-lg'
            }
          `}
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Syncing...
            </span>
          ) : (
            `Sync Selected (${selectedProjects.size + selectedLabels.size} items)`
          )}
        </button>
        
        {selectedLabels.size > 0 && (
          <button
            onClick={debugLabels}
            className="px-4 py-3 rounded-lg font-medium bg-gray-600 text-white hover:bg-gray-700 transition-all"
          >
            Debug Labels
          </button>
        )}
      </div>
    </div>
  )
}