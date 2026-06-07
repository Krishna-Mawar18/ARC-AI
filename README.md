<div align="center">
  <h1>ARC</h1>
  <p><strong>Automated Research Core</strong> — <em>Transform Documents into Knowledge.</em></p>
  <p>
    An AI-powered document intelligence platform that lets you upload PDFs and DOCXs,
    chat with your documents using RAG, and generate artifacts like summaries,
    study guides, flashcards, and question banks.
  </p>
</div>

---

## Features

- **Google Sign-In** — Firebase Authentication with automatic user sync to Supabase.
- **Project Management** — Organise documents, chats, and artifacts into projects.
- **Document Upload** — Drag-and-drop PDF/DOCX upload (up to 20 MB) with AWS S3 storage.
- **RAG Chat (2 Modes)** — Chat with your documents using Retrieval-Augmented Generation.
  - **Research Mode** — Deep analysis, key findings, conclusions, recommendations.
  - **Study Mode** — MCQ generation, revision notes, viva questions, flashcards.
- **Streaming Responses** — Real-time token-by-token streaming via ReadableStream.
- **Artifact Generation** — Generate summaries, study guides, research reports, flashcards, and question banks — copy or download as Markdown.
- **Document Viewer** — Inline PDF preview via presigned S3 URLs.
- **Data Isolation** — Row-Level Security ensures every user only sees their own data.

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **UI** | React 19, Tailwind CSS v4, Framer Motion |
| **Auth** | Firebase Authentication (Google OAuth) |
| **Database** | Supabase (PostgreSQL + pgvector) |
| **Storage** | AWS S3 (presigned URLs) |
| **LLM** | Groq — Qwen 3 32B (via LangChain) |
| **Embeddings** | OpenAI text-embedding-ada-002 |
| **Documents** | pdf-parse, mammoth (DOCX) |

## Architecture

```
Browser
  └── Firebase Auth (Google Sign-In)
       └── Next.js 16 App (App Router)
            ├── Client: React 19 + Tailwind v4
            ├── Server: API Route Handlers
            ├── AWS S3 (document storage)
            ├── Document Pipeline
            │    ├── Text Extraction (pdf-parse / mammoth)
            │    ├── Cleaning & Chunking (1000 chars, 200 overlap)
            │    ├── Embeddings (OpenAI ada-002)
            │    └── pgvector (Supabase)
            └── LangChain → Groq API (Qwen 3 32B)
                 └── Streaming Response → ReadableStream → UI
```

## Folder Structure

```
arc/
├── app/
│   ├── (auth)/signin/page.tsx          # Sign-in page
│   ├── (landing)/page.tsx              # Marketing landing page
│   ├── chat/[projectId]/page.tsx       # Chat workspace
│   ├── projects/page.tsx               # Project dashboard
│   └── api/
│       ├── auth/sync/route.ts          # POST — Firebase → Supabase user sync
│       ├── projects/route.ts           # GET/POST — list & create projects
│       ├── documents/
│       │   ├── route.ts                # GET — list documents
│       │   ├── upload/route.ts         # POST — upload & process document
│       │   ├── [id]/route.ts           # DELETE — delete document
│       │   └── presigned-url/route.ts  # GET — presigned S3 URL
│       ├── chat/route.ts               # POST — streaming RAG chat
│       ├── messages/route.ts           # GET — fetch chat history
│       └── artifacts/
│           ├── route.ts                # GET — list artifacts
│           └── generate/route.ts       # POST — generate artifact
├── components/                         # Reusable UI components
├── hooks/                              # useAuth, useRequireAuth
├── lib/
│   ├── firebase/                       # Firebase config + auth helpers
│   ├── supabase/                       # Client & server Supabase clients
│   ├── aws/s3.ts                       # S3 upload, presigned URL, delete
│   ├── groq/client.ts                  # LangChain Groq model
│   ├── pipeline/process.ts             # Document processing pipeline
│   └── fetchWithAuth.ts                # Authenticated fetch helper
├── types/index.ts                      # Shared TypeScript types
├── database/schema.sql                 # PostgreSQL schema + RLS policies
└── AGENTS.md                           # AI assistant rules
```

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project with pgvector enabled
- A Firebase project with Google Sign-In enabled
- An AWS S3 bucket
- An OpenAI API key (for embeddings)
- A Groq API key

### 1. Clone and Install

```bash
git clone https://github.com/Krishna-Mawar18/ARC-AI.git
cd ARC-AI
npm install
```

### 2. Environment Variables

Create a `.env.local` file:

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# AWS S3
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=

# OpenAI (embeddings)
OPENAI_API_KEY=

# Groq
GROQ_API_KEY=
```

### 3. Database

Run `database/schema.sql` in your Supabase SQL editor. This creates all tables, indexes, RLS policies, and the `match_documents` function.

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Reference

| Method | Route | Description |
|---|---|---|
| `POST` | `/api/auth/sync` | Sync Firebase user to Supabase |
| `GET` | `/api/projects` | List user's projects |
| `POST` | `/api/projects` | Create a project |
| `GET` | `/api/documents?projectId=` | List documents in a project |
| `POST` | `/api/documents/upload` | Upload and process a document |
| `DELETE` | `/api/documents/[id]` | Delete a document and its data |
| `GET` | `/api/documents/presigned-url?id=` | Get a presigned S3 URL |
| `POST` | `/api/chat` | Streaming RAG chat |
| `GET` | `/api/messages?projectId=` | Get chat messages |
| `GET` | `/api/artifacts?projectId=` | List artifacts |
| `POST` | `/api/artifacts/generate` | Generate an artifact |

## Usage

1. **Sign in** with Google.
2. **Create a project** from the dashboard.
3. **Upload a PDF or DOCX** via drag-and-drop.
4. **Chat with your document** — toggle between Research and Study mode.
5. **Generate artifacts** — summaries, study guides, flashcards, and more.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

## Limitations

- PDF and DOCX only (no OCR, no images)
- English-only processing
- 20 MB max file size
- Fixed chunking strategy (not semantic)
- Single AI model (Groq Qwen 3 32B)
- No citation tracking or source highlighting

## License

Private — under active development.
