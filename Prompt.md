# ARC — AI Build Prompt

Use this prompt when building ARC with an AI coding assistant (Cursor, Windsurf, Claude Code, etc.). Feed sections progressively — foundation first, then features.

---

## MASTER CONTEXT PROMPT

> Paste this at the start of every session.

```
You are building ARC (Automated Research Core) — an AI-powered document intelligence and research platform.

Tech stack:
- Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui, Framer Motion
- Firebase Authentication (Google Sign-In only)
- Supabase (PostgreSQL + pgvector)
- AWS S3 (file storage)
- LangChain for AI orchestration
- Groq API with Qwen 3 32B model
- Next.js Route Handlers for backend

Core rules:
1. Use App Router only — no Pages Router
2. All database access uses Supabase client with Row Level Security
3. S3 file URLs must always be signed/presigned — never public
4. AI responses must stream to the frontend using ReadableStream
5. All routes under /projects and /chat require authenticated session
6. Use shadcn/ui components as base — customize with Tailwind
7. Framer Motion for page and section animations only — not for functional UI
8. TypeScript strict mode — no `any` types
9. Keep components small and single-responsibility
10. Store all secrets in .env.local — never hardcode
```

---

## PROMPT 1 — Project Setup

```
Set up the ARC project from scratch.

1. Initialize Next.js 15 with TypeScript, Tailwind CSS, App Router
2. Install and configure shadcn/ui
3. Install dependencies:
   - firebase
   - @supabase/supabase-js
   - @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
   - langchain @langchain/groq
   - framer-motion
   - react-dropzone
   - react-markdown
4. Create .env.local with placeholders for:
   - NEXT_PUBLIC_FIREBASE_* (all Firebase config keys)
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_ANON_KEY
   - SUPABASE_SERVICE_ROLE_KEY
   - AWS_ACCESS_KEY_ID
   - AWS_SECRET_ACCESS_KEY
   - AWS_REGION
   - AWS_S3_BUCKET
   - GROQ_API_KEY
5. Set up lib/ folder with:
   - lib/firebase/config.ts (Firebase app init)
   - lib/firebase/auth.ts (Google sign-in, sign-out, session listener)
   - lib/supabase/client.ts (browser client)
   - lib/supabase/server.ts (server client with service role)
   - lib/aws/s3.ts (upload, presigned URL helpers)
   - lib/groq/client.ts (Groq LangChain init)
6. Create types/index.ts with interfaces: User, Project, Document, Chat, Message, Artifact
```

---

## PROMPT 2 — Database Schema

```
Create the Supabase database schema for ARC.

Generate a single SQL migration file at database/schema.sql with:

Tables:
- users: id (uuid pk), firebase_uid (text unique), email, name, avatar_url, created_at
- projects: id (uuid pk), user_id (uuid → users.id), title, description, created_at
- documents: id (uuid pk), project_id (uuid → projects.id), filename, file_url, file_type, upload_date
- document_chunks: id (uuid pk), document_id (uuid → documents.id), chunk_text (text), chunk_index (int)
- embeddings: id (uuid pk), chunk_id (uuid → document_chunks.id), embedding_vector (vector(1536))
- chats: id (uuid pk), project_id (uuid → projects.id), title, created_at
- messages: id (uuid pk), chat_id (uuid → chats.id), role (text: 'user'|'assistant'), content (text), created_at
- artifacts: id (uuid pk), project_id (uuid → projects.id), title, type (text), content (text), created_at

Requirements:
- Enable pgvector extension
- Add RLS on every table: users can only access rows where user_id matches their auth uid
- Add index on embeddings(embedding_vector) using ivfflat for cosine similarity
- Add index on document_chunks(document_id)
- Add index on messages(chat_id)
- created_at columns default to now()
```

---

## PROMPT 3 — Landing Page

```
Build the ARC landing page at app/(landing)/page.tsx.

Design reference: inspired by complexlaw.co.uk — confident, minimal, generous whitespace, serif italic accent in headings, section badge labels, alternating feature blocks.

Sections to build:

1. NAVBAR
   - Logo "ARC" left (navy, bold)
   - Links: Features · How it Works · (hidden on mobile)
   - Right: "Sign In" (ghost button) + "Get Started" (solid accent blue button)
   - Transparent at top, white + shadow on scroll (useEffect + scroll listener)

2. HERO
   - Small badge above heading: "AI Research Platform"
   - Headline: large serif display — 'Transform Documents into *Knowledge.*' (italic on last word)
   - Subtitle: one line — calm and clear value proposition
   - Two buttons: "Get Started Free" (primary) + "See How It Works" (ghost)
   - Subtle decorative abstract shape / grid graphic on the right (SVG or div-based)
   - Framer Motion: fade-in + slide-up on load

3. FEATURE HIGHLIGHT STRIP
   - 3 inline chips/badges: "PDF & DOCX Support" · "Research Mode" · "Study Mode"
   - Horizontal, centered, muted style

4. HOW IT WORKS (3 steps)
   - Section badge: "PROCESS"
   - Heading: "From upload to insight in *seconds.*"
   - 3 cards: Upload Document → Ask or Analyze → Get Results
   - Icon + title + one-line description per card

5. MODES SECTION (2 columns)
   - Section badge: "MODES"
   - Left card: Research Mode — deep analysis, findings, insights
   - Right card: Study Mode — MCQs, flashcards, revision notes
   - Each card: icon, title, bullet list of capabilities, subtle card background

6. FINAL CTA
   - Dark navy full-width section
   - Heading: "Ready to study *smarter?*"
   - One button: "Start for Free"

7. FOOTER
   - Logo + tagline left
   - Links: Privacy · Terms
   - Copyright right

Styling rules:
- Background: #FAFAF8
- Primary text: #1A1A2E
- Accent: #2D6BE4
- Font: Inter for body, use CSS font-face or Google Fonts for display serif
- Rounded buttons: rounded-lg
- Cards: white bg, border border-gray-200, rounded-xl, shadow-sm hover:shadow-md hover:-translate-y-1 transition
- All sections: py-20 or py-24
- Framer Motion: each section fades in on scroll (whileInView, opacity 0→1, y 20→0)
```

---

## PROMPT 4 — Authentication

```
Build Google Sign-In authentication for ARC.

1. Create app/(auth)/signin/page.tsx:
   - Centered card layout
   - ARC logo + "Welcome back" heading
   - Single "Continue with Google" button (Google icon + text)
   - Calls signInWithGoogle() from lib/firebase/auth.ts
   - On success: upserts user to Supabase users table, redirects to /projects
   - On error: shows toast notification

2. Create lib/firebase/auth.ts:
   - signInWithGoogle(): GoogleAuthProvider + signInWithPopup
   - signOut(): Firebase signOut
   - onAuthStateChanged listener that exports current user reactively

3. Create hooks/useAuth.ts:
   - Returns: { user, loading, signIn, signOut }
   - Syncs Firebase auth state
   - On first sign-in, upserts user record to Supabase via API route

4. Create app/api/auth/sync/route.ts (POST):
   - Receives: { firebase_uid, email, name, avatar_url }
   - Upserts into users table using service role client
   - Returns user record

5. Create middleware.ts:
   - Protect /projects and /chat routes
   - Redirect unauthenticated users to /signin
   - Use Firebase session cookie or client-side check
```

---

## PROMPT 5 — Projects Page

```
Build the Projects dashboard at app/projects/page.tsx.

Layout:
- Top navbar: ARC logo left, user avatar + sign out right
- Page heading: "Your Projects" with "New Project" button top-right
- Grid of project cards (3 cols desktop, 2 tablet, 1 mobile)

Project Card component (components/ProjectCard.tsx):
- White card, border, rounded-xl, hover shadow + lift
- Top: colored initial avatar (first letter of project title)
- Title (bold)
- Description (1 line, muted, truncated)
- Meta row: document count + last active date
- Click navigates to /chat/[projectId]

New Project Modal:
- shadcn Dialog
- Fields: Title (required), Description (optional)
- Submit: POST to /api/projects → insert to Supabase → refresh list
- Close on success

Data fetching:
- Use server component: fetch projects from Supabase filtered by current user's firebase_uid
- Or use SWR/React Query if client component preferred

Empty state:
- Centered illustration placeholder + "Create your first project" button
```

---

## PROMPT 6 — Document Upload

```
Build document upload functionality for ARC.

1. Create components/DocumentUpload.tsx:
   - react-dropzone for drag-and-drop
   - Accepts: .pdf, .docx only
   - Shows: dashed border zone with upload icon and "Drop PDF or DOCX here" text
   - On file selected: shows filename chip with × remove button
   - Upload button: calls upload flow
   - Progress indicator during upload

2. Create app/api/documents/upload/route.ts (POST):
   - Receives: multipart form data (file + project_id)
   - Validates file type (pdf/docx only) and size (max 20MB)
   - Uploads file to AWS S3 using lib/aws/s3.ts
   - Inserts document record into Supabase documents table
   - Triggers document processing pipeline (call processDocument())
   - Returns: { document_id, filename, status }

3. Create lib/aws/s3.ts:
   - uploadFile(file: Buffer, key: string, contentType: string): uploads to S3
   - getPresignedUrl(key: string): returns signed URL valid for 1 hour

4. Create lib/pipeline/process.ts (document processing pipeline):
   - extractText(fileBuffer, fileType): extract raw text from PDF (use pdf-parse) or DOCX (use mammoth)
   - cleanText(text): normalize whitespace, remove boilerplate
   - chunkText(text, chunkSize=1000, overlap=200): returns string[]
   - generateEmbeddings(chunks): call Groq/OpenAI embeddings API, returns vector[]
   - storeChunks(documentId, chunks, vectors): bulk insert into document_chunks + embeddings tables
```

---

## PROMPT 7 — Chat Page & Mode Toggle

```
Build the Chat workspace at app/chat/[projectId]/page.tsx.

Layout (two-panel desktop):
- Left sidebar (280px): project name, document list, uploaded files, artifacts list
- Right main area: chat messages + input bar at bottom

Left Sidebar:
- Project title at top
- "Documents" section: list of uploaded files with filename and file type badge
  - "+ Upload Document" button at bottom (opens DocumentUpload component)
- "Artifacts" section: list of saved generated outputs, clickable to preview

Chat Messages Area:
- Scrollable message list
- User message: right-aligned, accent blue bubble
- Assistant message: left-aligned, white card with subtle border
- Markdown rendering for assistant responses (use react-markdown)
- Auto-scroll to bottom on new message
- Streaming: show blinking cursor while AI is generating

Input Bar (bottom):
- Mode toggle — pill switcher inside the bar, left side:
  [ Research ]  [ Study ]
  - Active: solid accent blue, white text, rounded-full pill
  - Inactive: transparent bg, muted text
  - Switching mode updates system prompt context
- Text input: grows with content (textarea, max 4 rows)
- Send button: right side, icon button, disabled when empty or loading
- Keyboard: Enter sends, Shift+Enter newlines

Behavior:
- On send: append user message to UI immediately
- POST to /api/chat with { message, projectId, mode, history }
- Stream response back, append token by token to assistant message
- On complete: save both messages to Supabase messages table

Mode behavior:
- Research mode system prompt: focus on analysis, findings, insights, recommendations from documents
- Study mode system prompt: focus on generating MCQs, questions, flashcards, revision notes from documents
```

---

## PROMPT 8 — RAG Chat API

```
Build the RAG-powered chat API route at app/api/chat/route.ts.

This is the core intelligence route. It must:

1. Receive POST: { message: string, projectId: string, mode: 'research' | 'study', history: Message[] }

2. Validate auth — return 401 if not authenticated

3. Embed the user query:
   - Generate embedding vector for the user's message using the same embedding model

4. Similarity search:
   - Query pgvector: SELECT chunk_text FROM embeddings JOIN document_chunks 
     WHERE document belongs to projectId
     ORDER BY embedding_vector <=> query_vector LIMIT 8

5. Build context string from retrieved chunks

6. Build system prompt based on mode:

   RESEARCH MODE system prompt:
   "You are a research analyst. Use only the provided document context to answer.
   Focus on: key findings, important concepts, insights, conclusions, and recommendations.
   Always ground your answers in the document. Be precise and analytical."

   STUDY MODE system prompt:
   "You are a study assistant. Use only the provided document context.
   When asked, generate MCQs, short answer questions, long answer questions, viva questions,
   flashcards (Q→A format), or revision notes. Be structured and pedagogically clear."

7. Construct final prompt:
   - System: [mode-specific system prompt]
   - Context: [retrieved chunks]
   - History: [last 6 messages]
   - User: [current message]

8. Call Groq API (Qwen 3 32B) with streaming enabled via LangChain

9. Return ReadableStream — pipe tokens to client as they generate

10. After streaming completes, save user + assistant messages to Supabase (fire-and-forget)

Error handling:
- Return 400 for missing fields
- Return 500 with generic message on LLM/DB errors (never expose internals)
- Log errors server-side
```

---

## PROMPT 9 — Artifact Generation

```
Build artifact generation for ARC.

1. Add "Generate Artifact" button in the chat sidebar (or as a chat action).

2. Create app/api/artifacts/generate/route.ts (POST):
   - Receives: { projectId, type, sourceMessageIds? }
   - Types: 'summary' | 'study_guide' | 'research_report' | 'flashcards' | 'question_bank'
   - Retrieves relevant document chunks for the project
   - Calls Groq with artifact-specific prompt:
     - summary: "Generate a comprehensive summary with key points..."
     - study_guide: "Create a structured study guide with sections, key concepts, and review questions..."
     - research_report: "Generate a research report with abstract, findings, analysis, conclusions..."
     - flashcards: "Generate 15 flashcards in Q: / A: format covering key concepts..."
     - question_bank: "Generate 10 MCQs, 5 short answer, and 3 long answer questions..."
   - Saves artifact to Supabase artifacts table
   - Returns artifact record

3. Create components/ArtifactViewer.tsx:
   - Modal or slide-over panel
   - Renders artifact content as markdown
   - "Copy" button
   - "Download as .txt" button

4. Display artifacts list in chat sidebar — click to open ArtifactViewer
```

---

## PROMPT 10 — Polish & Final Integration

```
Final polish pass for ARC.

1. Loading states:
   - Skeleton loaders for project cards on /projects
   - Typing indicator (three animated dots) while AI streams
   - Spinner on document upload

2. Error handling:
   - Toast notifications (shadcn Toaster) for: upload errors, auth errors, chat errors
   - Empty states: no projects, no documents, no messages yet

3. Responsive layout:
   - Mobile: single column, bottom nav bar with icons (Projects, Chat, Profile)
   - Chat on mobile: sidebar hidden by default, hamburger to open
   - Input bar full-width on mobile

4. Framer Motion:
   - Project cards: staggered fade-in on load
   - Chat messages: slide-in from bottom
   - Mode toggle: smooth pill slide using layout animation

5. Performance:
   - Streaming responses — never wait for full completion
   - Optimistic UI — append user message immediately before API response
   - Lazy load artifact content

6. Accessibility:
   - All buttons have aria-label
   - Focus ring on all interactive elements
   - Mode toggle keyboard accessible (arrow keys)

7. Final check:
   - All env variables loaded via process.env only
   - No hardcoded API keys anywhere
   - RLS tested: user A cannot access user B's projects
   - S3 URLs are presigned, never permanent public
```

---

## NOTES FOR AI ASSISTANT

- Build features in the order of these prompts — each depends on the previous
- After each prompt, verify the feature works before moving to the next
- When in doubt about a component, prefer shadcn/ui base + Tailwind customization over building from scratch
- The mode toggle is the most important UX element — get it feeling smooth and clear
- The RAG pipeline (Prompt 8) is the core — test with a real document before building UI around it
