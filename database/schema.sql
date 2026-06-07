-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  firebase_uid TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Projects table
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Documents table
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  filename TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL CHECK (file_type IN ('pdf', 'docx')),
  upload_date TIMESTAMPTZ DEFAULT now()
);

-- Document chunks table
CREATE TABLE document_chunks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  chunk_text TEXT NOT NULL,
  chunk_index INT NOT NULL
);

-- Embeddings table with pgvector
CREATE TABLE embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chunk_id UUID NOT NULL REFERENCES document_chunks(id) ON DELETE CASCADE,
  embedding_vector VECTOR(1536) NOT NULL
);

-- Chats table
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Messages table
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Artifacts table
CREATE TABLE artifacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('summary', 'study_guide', 'research_report', 'flashcards', 'question_bank')),
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_embeddings_vector ON embeddings USING ivfflat (embedding_vector vector_cosine_ops);
CREATE INDEX idx_document_chunks_document_id ON document_chunks(document_id);
CREATE INDEX idx_messages_chat_id ON messages(chat_id);
CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_documents_project_id ON documents(project_id);
CREATE INDEX idx_chats_project_id ON chats(project_id);
CREATE INDEX idx_artifacts_project_id ON artifacts(project_id);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE document_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE embeddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE artifacts ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can only access their own data
CREATE POLICY users_policy ON users
  USING (firebase_uid = current_setting('app.current_firebase_uid', true));

CREATE POLICY projects_policy ON projects
  USING (user_id IN (SELECT id FROM users WHERE firebase_uid = current_setting('app.current_firebase_uid', true)));

CREATE POLICY documents_policy ON documents
  USING (project_id IN (
    SELECT p.id FROM projects p
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));

CREATE POLICY document_chunks_policy ON document_chunks
  USING (document_id IN (
    SELECT d.id FROM documents d
    JOIN projects p ON p.id = d.project_id
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));

CREATE POLICY embeddings_policy ON embeddings
  USING (chunk_id IN (
    SELECT dc.id FROM document_chunks dc
    JOIN documents d ON d.id = dc.document_id
    JOIN projects p ON p.id = d.project_id
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));

CREATE POLICY chats_policy ON chats
  USING (project_id IN (
    SELECT p.id FROM projects p
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));

CREATE POLICY messages_policy ON messages
  USING (chat_id IN (
    SELECT c.id FROM chats c
    JOIN projects p ON p.id = c.project_id
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));

CREATE POLICY artifacts_policy ON artifacts
  USING (project_id IN (
    SELECT p.id FROM projects p
    JOIN users u ON u.id = p.user_id
    WHERE u.firebase_uid = current_setting('app.current_firebase_uid', true)
  ));
