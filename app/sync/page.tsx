'use client'

import { useState } from 'react'
import { SyncSelector } from '@/src/components/features/sync-selector'
import { useRouter } from 'next/navigation'

export default function SyncPage() {
  const [isSyncing, setIsSyncing] = useState(false)
  const [syncResult, setSyncResult] = useState<any>(null)
  const router = useRouter()

  const handleSync = async (selectedProjects: string[], selectedLabels: string[]) => {
    setIsSyncing(true)
    setSyncResult(null)

    try {
      const response = await fetch('/api/todoist/sync-filtered', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectIds: selectedProjects,
          labelIds: selectedLabels,
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        setSyncResult(data.data)
        // Redirect to main page after successful sync
        setTimeout(() => {
          router.push('/')
        }, 2000)
      } else {
        setSyncResult({ error: data.error })
      }
    } catch (error) {
      setSyncResult({ error: error instanceof Error ? error.message : 'Sync failed' })
    } finally {
      setIsSyncing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <header className="bg-gray-900 dark:bg-gray-950 shadow-lg border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white gradient-text">
                Selective Sync
              </h1>
              <p className="mt-1 text-sm text-gray-400">
                Choose which projects and labels to sync from Todoist
              </p>
            </div>
            <button
              onClick={() => router.push('/')}
              className="flex items-center gap-2 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Tasks
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {syncResult && (
          <div className={`mb-6 p-6 rounded-xl shadow-lg animate-slide-in ${
            syncResult.error 
              ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800' 
              : 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
          }`}>
            {syncResult.error ? (
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-medium">Sync Failed</p>
                  <p className="mt-1 text-sm">{syncResult.error}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-3">
                <svg className="w-6 h-6 flex-shrink-0 mt-0.5 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-medium">Sync completed successfully!</p>
                  <p className="mt-1 text-sm">
                    Synced {syncResult.synced?.tasks || 0} tasks from {syncResult.synced?.projects || 0} projects 
                    and {syncResult.synced?.labels || 0} labels
                  </p>
                  <div className="mt-2 text-sm opacity-75 flex items-center gap-2">
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-current"></div>
                    <span>Redirecting to tasks...</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="bg-gray-800 dark:bg-gray-900 rounded-xl shadow-2xl p-8 animate-fade-in border border-gray-700">
          <SyncSelector onSync={handleSync} isLoading={isSyncing} />
        </div>
      </main>
    </div>
  )
}