'use client'

import { useState, useRef, useEffect, use } from 'react'
import { useAuthContext } from '@/components/AuthContext'
import { useRouter } from 'next/navigation'
import { DocumentUpload } from '@/components/DocumentUpload'
import { ModeToggle } from '@/components/ModeToggle'
import { ArtifactViewer } from '@/components/ArtifactViewer'
import { DocumentViewer } from '@/components/DocumentViewer'
import { ConfirmDialog } from '@/components/ConfirmDialog'
import { fetchWithAuth } from '@/lib/fetchWithAuth'
import type { Message, ChatMode, Artifact, Document } from '@/types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

export default function ChatPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const { user, loading: authLoading } = useAuthContext()
  const router = useRouter()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [mode, setMode] = useState<ChatMode>('research')
  const [streaming, setStreaming] = useState(false)
  const [documents, setDocuments] = useState<Document[]>([])
  const [artifacts, setArtifacts] = useState<Artifact[]>([])
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null)
  const [showUpload, setShowUpload] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null)
  const [deletingDoc, setDeletingDoc] = useState<string | null>(null)
  const [showClearConfirm, setShowClearConfirm] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const avatarColors = [
    '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B',
    '#F43F5E', '#06B6D4', '#F97316', '#EC4899',
  ]

  function userAvatarBg(key: string) {
    const index = key.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % avatarColors.length
    return avatarColors[index]
  }

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      fetchDocuments()
      fetchArtifacts()
      fetchMessages()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, projectId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const fetchDocuments = async (selectDocId?: string) => {
    try {
      const response = await fetchWithAuth(`/api/documents?projectId=${projectId}`)
      if (response.ok) {
        const data = await response.json()
        setDocuments(data.documents)
        if (selectDocId) {
          const doc = data.documents.find((d: Document) => d.id === selectDocId)
          if (doc) setSelectedDocument(doc)
        }
      }
    } catch {
      console.error('Failed to fetch documents')
    }
  }

  const fetchArtifacts = async () => {
    try {
      const response = await fetchWithAuth(`/api/artifacts?projectId=${projectId}`)
      if (response.ok) {
        const data = await response.json()
        const cleaned = data.artifacts.map((a: Artifact) => ({
          ...a,
          content: a.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim(),
        }))
        setArtifacts(cleaned)
      }
    } catch {
      console.error('Failed to fetch artifacts')
    }
  }

  const fetchMessages = async () => {
    try {
      const response = await fetchWithAuth(`/api/messages?projectId=${projectId}`)
      if (response.ok) {
        const data = await response.json()
        const cleaned = data.messages.map((m: Message) => ({
          ...m,
          content: m.content.replace(/<think>[\s\S]*?<\/think>/g, '').trim(),
        }))
        setMessages(cleaned)
      }
    } catch {
      console.error('Failed to fetch messages')
    }
  }

  const handleSend = async () => {
    if (!input.trim() || streaming) return

    const userMessage: Message = {
      id: crypto.randomUUID(),
      chat_id: '',
      role: 'user',
      content: input.trim(),
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setStreaming(true)

    const assistantMessageId = crypto.randomUUID()
    const assistantMessage: Message = {
      id: assistantMessageId,
      chat_id: '',
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, assistantMessage])

    try {
      const response = await fetchWithAuth('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          projectId,
          mode,
          history: messages.slice(-6),
        }),
      })

      if (!response.ok) throw new Error('Chat request failed')

      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      let fullContent = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const text = decoder.decode(value, { stream: true })
        fullContent += text
        const displayContent = fullContent.replace(/<think>[\s\S]*?<\/think>/g, '').trim()

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === assistantMessageId ? { ...msg, content: displayContent } : msg
          )
        )
      }
    } catch {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === assistantMessageId
            ? { ...msg, content: 'Sorry, an error occurred while processing your request.' }
            : msg
        )
      )
    } finally {
      setStreaming(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleGenerateArtifact = async (type: Artifact['type']) => {
    try {
      const response = await fetchWithAuth('/api/artifacts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, type }),
      })
      if (response.ok) {
        fetchArtifacts()
      }
    } catch {
      console.error('Failed to generate artifact')
    }
  }

  const handleClearChat = async () => {
    try {
      const response = await fetchWithAuth(`/api/messages?projectId=${projectId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        setMessages([])
      }
    } catch {
      console.error('Failed to clear chat')
    } finally {
      setShowClearConfirm(false)
    }
  }

  const handleDeleteDocument = async (docId: string) => {
    setDeletingDoc(docId)
    try {
      const response = await fetchWithAuth(`/api/documents/${docId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        if (selectedDocument?.id === docId) {
          setSelectedDocument(null)
        }
        fetchDocuments()
      }
    } catch {
      console.error('Failed to delete document')
    } finally {
      setDeletingDoc(null)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`overflow-hidden flex-shrink-0 border-r border-border bg-surface transition-all duration-300 ${
          sidebarOpen ? 'w-72' : 'w-0'
        } fixed inset-y-0 left-0 z-40 md:static`}
        style={sidebarOpen ? {} : { borderRight: 'none' }}
      >
        <div className="flex h-full flex-col">
          <div className="border-b border-border p-4">
            <div className="flex items-center justify-between">
              <a
                href="/projects"
                className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-accent transition-colors"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
                Projects
              </a>
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-1 text-muted hover:text-primary"
                aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {sidebarOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {/* Documents */}
            <div className="mb-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Documents
                </h3>
                <button
                  onClick={() => setShowUpload(!showUpload)}
                  className="text-xs font-medium text-accent hover:text-accent-hover"
                >
                  {showUpload ? 'Cancel' : '+ Upload'}
                </button>
              </div>
              {showUpload && (
                <div className="mb-3">
                  <DocumentUpload projectId={projectId} onUploadComplete={(doc) => fetchDocuments(doc.id)} />
                </div>
              )}
              {documents.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-3 py-6 text-center">
                  <svg className="h-6 w-6 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <p className="text-xs text-muted">No documents uploaded yet.</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {documents.map((doc) => (
                    <li key={doc.id} className="group">
                      <div
                        className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm transition-colors ${
                          selectedDocument?.id === doc.id
                            ? 'bg-accent/10 text-accent'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <button
                          onClick={() => setSelectedDocument(doc)}
                          className="flex flex-1 items-center gap-2 overflow-hidden text-left"
                        >
                          <span className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded text-[10px] font-bold uppercase ${
                            doc.file_type === 'pdf' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                          }`}>
                            {doc.file_type}
                          </span>
                          <span className="truncate text-primary">{doc.filename}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteDocument(doc.id)}
                          disabled={deletingDoc === doc.id}
                          className="flex-shrink-0 rounded p-1 text-muted opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                          aria-label={`Delete ${doc.filename}`}
                        >
                          {deletingDoc === doc.id ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-destructive border-t-transparent" />
                          ) : (
                            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Artifacts */}
            <div>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted">
                Artifacts
              </h3>
              {artifacts.length === 0 ? (
                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border px-3 py-6 text-center">
                  <svg className="h-6 w-6 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                  </svg>
                  <p className="text-xs text-muted">No artifacts yet.</p>
                </div>
              ) : (
                <ul className="space-y-1">
                  {artifacts.map((artifact) => {
                    const typeColors: Record<string, string> = {
                      summary: 'bg-blue-50 text-blue-600',
                      study_guide: 'bg-purple-50 text-purple-600',
                      flashcards: 'bg-emerald-50 text-emerald-600',
                      question_bank: 'bg-amber-50 text-amber-600',
                      research_report: 'bg-rose-50 text-rose-600',
                    }
                    const color = typeColors[artifact.type] || 'bg-gray-50 text-gray-600'
                    return (
                      <li key={artifact.id}>
                        <button
                          onClick={() => setSelectedArtifact(artifact)}
                          className="w-full rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-gray-50"
                        >
                          <span className="line-clamp-1 font-medium text-primary">{artifact.title}</span>
                          <span className={`mt-0.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${color}`}>
                            {artifact.type.replace(/_/g, ' ')}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <div className="mt-4 space-y-1 border-t border-border pt-4">
                <p className="mb-2 text-[10px] font-medium uppercase tracking-wider text-muted">Generate</p>
                <button
                  onClick={() => handleGenerateArtifact('summary')}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-accent transition-colors hover:bg-gray-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Summary
                </button>
                <button
                  onClick={() => handleGenerateArtifact('study_guide')}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-accent transition-colors hover:bg-gray-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Study Guide
                </button>
                <button
                  onClick={() => handleGenerateArtifact('flashcards')}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-accent transition-colors hover:bg-gray-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Flashcards
                </button>
                <button
                  onClick={() => handleGenerateArtifact('question_bank')}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-accent transition-colors hover:bg-gray-50"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  Question Bank
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center gap-3 border-b border-border bg-surface/80 backdrop-blur-lg px-4 py-3">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 text-muted hover:text-primary"
              aria-label="Expand sidebar"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>
          )}
          <a href="/projects" className="flex items-center gap-2">
            <img src="/logo.png" alt="ARC" className="h-6 w-6" />
            <span className="text-sm font-semibold text-primary hidden sm:block">ARC</span>
          </a>
          <div className="ml-auto flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                Clear chat
              </button>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center px-4">
              <div className="max-w-lg text-center">
                <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10">
                  <svg className="h-8 w-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
                  </svg>
                </div>
                <h3 className="mb-2 text-xl font-semibold text-primary">How can I help you?</h3>
                <p className="mb-8 text-sm leading-relaxed text-muted">
                  Upload documents to get started, or ask me anything about your research.
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => { setInput('Summarize the main document'); textareaRef.current?.focus() }}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-muted transition-all hover:border-accent/30 hover:text-accent"
                  >
                    Summarize my document
                  </button>
                  <button
                    onClick={() => { setInput('What are the key findings?'); textareaRef.current?.focus() }}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-muted transition-all hover:border-accent/30 hover:text-accent"
                  >
                    Key findings
                  </button>
                  <button
                    onClick={() => { setInput('Generate a study guide for this material'); textareaRef.current?.focus() }}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-muted transition-all hover:border-accent/30 hover:text-accent"
                  >
                    Generate study guide
                  </button>
                  <button
                    onClick={() => { setInput('Explain the main concepts in simple terms'); textareaRef.current?.focus() }}
                    className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-medium text-muted transition-all hover:border-accent/30 hover:text-accent"
                  >
                    Explain simply
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div
                    className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                      msg.role === 'user'
                        ? user?.photoURL
                          ? 'overflow-hidden ring-2 ring-border'
                          : 'ring-2 ring-border'
                        : 'bg-accent/10'
                    }`}
                    style={msg.role === 'user' && !user?.photoURL ? { backgroundColor: userAvatarBg(user?.displayName || user?.email || '') } : undefined}>
                    {msg.role === 'user' ? (
                      user?.photoURL ? (
                        <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-xs font-bold text-white">
                          {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      )
                    ) : (
                      <svg className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
                      </svg>
                    )}
                  </div>
                  <div className={`flex min-w-0 flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user'
                          ? 'bg-accent text-white rounded-tr-md'
                          : 'border border-border bg-surface text-primary rounded-tl-md'
                      }`}
                    >
                      {msg.role === 'assistant' ? (
                        <div className="prose prose-sm max-w-none prose-headings:text-primary prose-p:text-primary prose-strong:text-primary prose-code:text-accent">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content || (streaming ? '' : '')}
                          </ReactMarkdown>
                          {msg.content === '' && streaming && (
                            <span className="inline-flex items-center gap-1">
                              <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:0ms]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:150ms]" />
                              <span className="h-2 w-2 animate-bounce rounded-full bg-accent [animation-delay:300ms]" />
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm text-white">{msg.content}</p>
                      )}
                    </div>
                    {msg.created_at && (
                      <span className="mt-1 px-1 text-[10px] text-muted">
                        {new Date(msg.created_at).toLocaleTimeString('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t border-border bg-surface px-4 py-4">
          <div className="mx-auto flex max-w-3xl flex-col gap-3">
            <ModeToggle mode={mode} onModeChange={setMode} />

            <div className="flex items-end gap-2">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a question about your document..."
                rows={1}
                className="max-h-32 flex-1 resize-none rounded-lg border border-border bg-background px-4 py-3 text-sm text-primary placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || streaming}
                className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send message"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Document Viewer */}
      {selectedDocument && (
        <DocumentViewer
          document={selectedDocument}
          onClose={() => setSelectedDocument(null)}
        />
      )}

      {/* Artifact Viewer */}
      {selectedArtifact && (
        <ArtifactViewer
          artifact={selectedArtifact}
          onClose={() => setSelectedArtifact(null)}
        />
      )}

      <ConfirmDialog
        open={showClearConfirm}
        title="Clear Chat"
        message="Are you sure you want to clear all messages? This action cannot be undone."
        confirmLabel="Clear"
        variant="danger"
        onConfirm={handleClearChat}
        onCancel={() => setShowClearConfirm(false)}
      />
    </div>
  )
}
