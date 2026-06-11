'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import { ConfirmDialog } from './ConfirmDialog'
import { EditProjectModal } from './EditProjectModal'
import type { Project } from '@/types'

interface ProjectCardProps {
  project: Project
  onUpdate: () => void
}

const colorPairs = [
  { bg: 'bg-blue-50', text: 'text-blue-600', bar: 'bg-blue-500' },
  { bg: 'bg-purple-50', text: 'text-purple-600', bar: 'bg-purple-500' },
  { bg: 'bg-emerald-50', text: 'text-emerald-600', bar: 'bg-emerald-500' },
  { bg: 'bg-amber-50', text: 'text-amber-600', bar: 'bg-amber-500' },
  { bg: 'bg-rose-50', text: 'text-rose-600', bar: 'bg-rose-500' },
  { bg: 'bg-cyan-50', text: 'text-cyan-600', bar: 'bg-cyan-500' },
]

export function ProjectCard({ project, onUpdate }: ProjectCardProps) {
  const router = useRouter()
  const initial = project.title.charAt(0).toUpperCase()
  const colorIndex = project.title.length % colorPairs.length
  const colors = colorPairs[colorIndex]
  const [showEdit, setShowEdit] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      const response = await fetchWithAuth(`/api/projects/${project.id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        onUpdate()
      }
    } catch {
      console.error('Failed to delete project')
    } finally {
      setDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  return (
    <>
      <div
        onClick={() => router.push(`/chat/${project.id}`)}
        className="group relative w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-surface shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
      >
        <div className={`h-1 w-full ${colors.bar}`} />
        <div className="p-6">
          <div className="flex items-start justify-between">
            <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-lg ${colors.bg} text-sm font-bold ${colors.text}`}>
              {initial}
            </div>
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowEdit(true)
                }}
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-gray-100 hover:text-primary"
                aria-label="Edit project"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
                </svg>
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowDeleteConfirm(true)
                }}
                disabled={deleting}
                className="rounded-lg p-1.5 text-muted transition-colors hover:bg-destructive/10 hover:text-destructive"
                aria-label="Delete project"
              >
                {deleting ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-destructive border-t-transparent" />
                ) : (
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                  </svg>
                )}
              </button>
            </div>
          </div>
          <h3 className="mb-1 text-base font-semibold text-primary transition-colors group-hover:text-accent">
            {project.title}
          </h3>
          {project.description && (
            <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-muted">{project.description}</p>
          )}
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {new Date(project.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>
      </div>

      <EditProjectModal
        open={showEdit}
        project={project}
        onClose={() => setShowEdit(false)}
        onSaved={onUpdate}
      />

      <ConfirmDialog
        open={showDeleteConfirm}
        title="Delete Project"
        message={`Are you sure you want to delete "${project.title}"? This action cannot be undone and will remove all associated documents and chats.`}
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </>
  )
}
