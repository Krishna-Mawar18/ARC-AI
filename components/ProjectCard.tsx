'use client'

import { useRouter } from 'next/navigation'
import type { Project } from '@/types'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter()
  const initial = project.title.charAt(0).toUpperCase()

  return (
    <button
      onClick={() => router.push(`/chat/${project.id}`)}
      className="group w-full rounded-xl border border-border bg-surface p-6 text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
    >
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-sm font-bold text-accent">
        {initial}
      </div>
      <h3 className="mb-1 text-base font-semibold text-primary group-hover:text-accent">
        {project.title}
      </h3>
      {project.description && (
        <p className="mb-4 line-clamp-1 text-sm text-muted">{project.description}</p>
      )}
      <div className="flex items-center gap-4 text-xs text-muted">
        <span>
          {new Date(project.created_at).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })}
        </span>
      </div>
    </button>
  )
}
