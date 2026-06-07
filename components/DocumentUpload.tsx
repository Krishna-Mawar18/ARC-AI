'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { fetchWithAuth } from '@/lib/fetchWithAuth'

interface DocumentUploadProps {
  projectId: string
  onUploadComplete: (document: { id: string; filename: string }) => void
}

export function DocumentUpload({ projectId, onUploadComplete }: DocumentUploadProps) {
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  })

  const handleUpload = async () => {
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('projectId', projectId)

      const response = await fetchWithAuth('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        setFile(null)
        const data = await response.json()
        onUploadComplete({ id: data.document_id, filename: data.filename })
      }
    } catch {
      console.error('Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-lg border-2 border-dashed p-4 text-center transition-colors ${
          isDragActive
            ? 'border-accent bg-accent/5'
            : 'border-border hover:border-accent/50'
        }`}
      >
        <input {...getInputProps()} />
        <svg
          className="mx-auto mb-2 h-8 w-8 text-muted"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>
        <p className="text-xs text-muted">
          {isDragActive ? 'Drop your file here' : 'Drop PDF or DOCX here'}
        </p>
      </div>

      {file && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-background px-3 py-2">
          <span className="truncate text-sm text-primary">{file.name}</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">
              {(file.size / 1024 / 1024).toFixed(1)} MB
            </span>
            <button
              onClick={() => setFile(null)}
              className="text-muted transition-colors hover:text-destructive"
              aria-label="Remove file"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {file && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {uploading ? 'Uploading...' : 'Upload Document'}
        </button>
      )}
    </div>
  )
}
