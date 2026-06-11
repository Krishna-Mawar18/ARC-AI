'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import type { Artifact } from '@/types'

interface ArtifactViewerProps {
  artifact: Artifact
  onClose: () => void
}

export function ArtifactViewer({ artifact, onClose }: ArtifactViewerProps) {
  const [copied, setCopied] = useState(false)

  const cleanContent = artifact.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim()

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanContent)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      console.error('Failed to copy')
    }
  }

  const handleDownload = () => {
    const blob = new Blob([cleanContent], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${artifact.title.replace(/\s+/g, '_')}.md`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const typeLabels: Record<string, string> = {
    summary: 'Summary',
    study_guide: 'Study Guide',
    flashcards: 'Flashcards',
    question_bank: 'Question Bank',
    research_report: 'Research Report',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col rounded-xl border border-border bg-surface shadow-lg">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-primary">{artifact.title}</h2>
            <span className="text-xs font-medium uppercase tracking-wider text-muted">
              {typeLabels[artifact.type] || artifact.type.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <button
              onClick={handleCopy}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
              aria-label="Copy content"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={handleDownload}
              className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-accent hover:text-accent"
              aria-label="Download as markdown file"
            >
              Download
            </button>
            <button
              onClick={onClose}
              className="ml-1 text-muted transition-colors hover:text-primary"
              aria-label="Close viewer"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div className="overflow-y-auto px-6 py-4">
          <div className="prose prose-sm max-w-none prose-headings:text-primary prose-p:text-primary prose-strong:text-primary">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {cleanContent}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  )
}
