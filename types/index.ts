export interface User {
  id: string
  firebase_uid: string
  email: string
  name: string
  avatar_url: string | null
  created_at: string
}

export interface Project {
  id: string
  user_id: string
  title: string
  description: string | null
  created_at: string
}

export interface Document {
  id: string
  project_id: string
  filename: string
  file_url: string
  file_type: 'pdf' | 'docx'
  upload_date: string
}

export interface DocumentChunk {
  id: string
  document_id: string
  chunk_text: string
  chunk_index: number
}

export interface Embedding {
  id: string
  chunk_id: string
  embedding_vector: number[]
}

export interface Chat {
  id: string
  project_id: string
  title: string
  created_at: string
}

export interface Message {
  id: string
  chat_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Artifact {
  id: string
  project_id: string
  title: string
  type: 'summary' | 'study_guide' | 'research_report' | 'flashcards' | 'question_bank'
  content: string
  created_at: string
}

export type ChatMode = 'research' | 'study'
