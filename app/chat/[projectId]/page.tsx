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
        setArtifacts(data.artifacts)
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
                  className="text-xs text-accent hover:text-accent-hover"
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
                <p className="text-xs text-muted">No documents uploaded yet.</p>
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
                          className="flex flex-1 items-center gap-2 overflow-hidden text-left text-primary"
                        >
                          <svg className="h-4 w-4 flex-shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                          </svg>
                          <span className="truncate">{doc.filename}</span>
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
                <p className="text-xs text-muted">No artifacts generated yet.</p>
              ) : (
                <ul className="space-y-1">
                  {artifacts.map((artifact) => (
                    <li key={artifact.id}>
                      <button
                        onClick={() => setSelectedArtifact(artifact)}
                        className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-primary hover:bg-gray-50"
                      >
                        <span className="line-clamp-1">{artifact.title}</span>
                        <span className="text-xs text-muted">{artifact.type}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 space-y-1">
                <button
                  onClick={() => handleGenerateArtifact('summary')}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-accent hover:bg-gray-50"
                >
                  + Generate Summary
                </button>
                <button
                  onClick={() => handleGenerateArtifact('study_guide')}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-accent hover:bg-gray-50"
                >
                  + Generate Study Guide
                </button>
                <button
                  onClick={() => handleGenerateArtifact('flashcards')}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-accent hover:bg-gray-50"
                >
                  + Generate Flashcards
                </button>
                <button
                  onClick={() => handleGenerateArtifact('question_bank')}
                  className="w-full rounded-lg px-2 py-1.5 text-left text-xs text-accent hover:bg-gray-50"
                >
                  + Generate Question Bank
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Header */}
        <header className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3">
          {!sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1 text-muted hover:text-primary"
              aria-label="Expand sidebar"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
              </svg>
            </button>
          )}
          <span className="text-sm font-semibold text-primary">Chat</span>
          <div className="ml-auto flex items-center gap-2">
            {messages.length > 0 && (
              <button
                onClick={() => setShowClearConfirm(true)}
                className="rounded-lg px-2 py-1 text-xs text-muted transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                Clear chat
              </button>
            )}
          </div>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="max-w-md text-center">
                <h3 className="mb-2 text-lg font-semibold text-primary">Ask anything about your document</h3>
                <p className="text-sm text-muted">
                  Upload a document and start a conversation. Switch between Research and Study mode.
                </p>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-accent text-white'
                        : 'border border-border bg-surface text-primary'
                    }`}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none prose-headings:text-primary prose-p:text-primary prose-strong:text-primary prose-code:text-accent">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.content || (streaming ? '' : '')}
                        </ReactMarkdown>
                        {msg.content === '' && streaming && (
                          <span className="inline-block h-4 w-2 animate-pulse bg-accent" />
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-white">{msg.content}</p>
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
