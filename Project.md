# ARC — Automated Research Core

> **"Transform Documents into Knowledge."**

**Version:** 1.0
**Status:** Architecture Finalized
**Type:** AI-Powered Document Intelligence & Research Platform

---

## 1. Overview

ARC is an AI-powered research and document intelligence platform. Users upload PDF and DOCX documents, interact with them through natural language, generate summaries, create study materials, extract insights, and perform deep semantic analysis.

ARC transforms static documents into interactive knowledge bases by combining LLMs, Retrieval-Augmented Generation (RAG), Vector Search, and Modern Web Technologies.

**Built for:** Students · Researchers · Professionals · Analysts · Knowledge Workers

---

## 2. Problem

Traditional document reading is slow and inefficient. Users spend hours reading lengthy PDFs, searching for specific information, creating notes manually, and preparing exam materials.

Existing tools provide only basic chat. ARC creates a complete research workflow — documents become searchable, explainable, and interactive.

---

## 3. Core Pages

### Landing Page
- Clean hero with tagline and CTA
- Feature highlights (Research mode, Study mode, Document intelligence)
- Sign In / Sign Up buttons (Google Auth)
- No clutter — one goal: get users into the app

### Projects Page (Dashboard)
- Grid of past projects
- Each card shows: project title, document count, last active date
- "New Project" button
- Accessible after sign-in

### Chat Page
- Document upload panel (PDF / DOCX)
- Chat interface with full conversation history
- **Mode toggle in the input bar:**
  - `Research` — deep analysis, findings, insights, recommendations
  - `Study` — MCQs, short/long questions, flashcards, revision notes
- Artifacts panel (saved outputs per project)

---

## 4. Features

### Authentication
- Provider: Firebase Authentication
- Method: Google Sign-In
- Session management, user-specific project isolation

### Project Workspace
- Users organize documents into named projects
- Each project contains: documents, chat history, generated artifacts, metadata

### Document Upload
- Formats: PDF, DOCX
- Flow: Upload → S3 Storage → Text Extraction → Chunking → Embeddings → pgvector → Ready

### AI Chat (Two Modes)

**Research Mode**
- Deep document analysis
- Key findings, insights, conclusions, recommendations
- Source-grounded, context-aware responses
- Multi-turn conversation memory

**Study Mode**
- MCQ generation
- Short / long / viva questions
- Flashcards (Question → Answer)
- Revision notes and key concepts

### Summarization
- Short Summary · Detailed Summary · Executive Summary

### Artifact Generation
- Notes, Study Guides, Research Reports, Concept Breakdowns, Question Banks
- Saved inside the project workspace

---

## 5. Design Language

**Inspired by:** [complexlaw.co.uk](https://www.complexlaw.co.uk/)

### Philosophy
ComplexLaw's design takes a topic that is inherently dense and intimidating (law) and makes it feel approachable, confident, and clear — through strong typography, generous whitespace, structured sections with subtle decorative elements, and a restrained color palette. ARC applies the same principle: research and documents are complex, but the interface should feel calm, intelligent, and trustworthy.

### Color Palette

| Role | Value | Usage |
|---|---|---|
| Background | `#FAFAF8` | Page background — warm off-white |
| Surface | `#FFFFFF` | Cards, panels |
| Primary | `#1A1A2E` | Deep navy — headings, navbar |
| Accent | `#2D6BE4` | Buttons, active states, links |
| Accent Italic | `#4F8EF7` | Hover states, highlights |
| Muted Text | `#6B7280` | Subtitles, metadata, labels |
| Border | `#E5E7EB` | Card borders, dividers |
| Destructive | `#EF4444` | Errors |

### Typography

| Element | Style |
|---|---|
| Display Heading | Serif (e.g. Playfair Display) — bold, large, italic accent on key word |
| Body / UI | Sans-serif (Inter or Geist) — clean, readable |
| Labels / Badges | Inter Medium — uppercase, letter-spaced |

**Key pattern from ComplexLaw:** Headlines mix upright text with an italic serif word for emphasis — e.g., *"Transform Documents into **Knowledge**."* — this should be replicated on the ARC landing page hero.

### Layout Principles

- **Generous whitespace** — sections breathe; no cramped content
- **Section badges** — small uppercase label above each section heading (e.g., `RESEARCH MODE`, `STUDY MODE`)
- **Asymmetric hero** — large headline left, subtle decorative graphic/illustration right
- **Horizontal scrolling trust bar** — no logos needed; use capability chips instead
- **Alternating content sections** — feature blocks alternate text-left/right to create visual rhythm
- **Full-width CTA sections** — dark navy background, single headline, one button

### Component Patterns

**Navbar**
- Logo left, nav links center (hidden on mobile), Sign In / Get Started right
- Transparent on scroll top, white + shadow on scroll

**Buttons**
- Primary: solid accent blue, rounded-lg, medium weight
- Secondary: outlined, same border-radius
- Ghost: text only, underline on hover

**Cards (Project tiles)**
- White background, `1px` border `#E5E7EB`, `rounded-xl`
- Subtle `box-shadow` on hover with upward translate
- Icon or initial avatar top-left, title, meta below

**Chat Input (Mode Toggle)**
- Toggle sits inside the input bar — left side pill switcher: `[ Research ] [ Study ]`
- Active mode pill: accent blue background, white text
- Inactive: transparent with muted text

**Upload Zone**
- Dashed border, centered icon + text, drag-and-drop + click
- On file attached: shows filename chip with remove `×`

### Micro-interactions
- Framer Motion: section fade-in on scroll (opacity 0→1, y 20→0)
- Button hover: slight scale + shadow
- Chat streaming: cursor blink on AI response
- Mode switch: smooth pill slide animation

### Responsive
- Mobile: stacked layout, bottom tab bar (Projects / Chat / Profile)
- Tablet: sidebar collapses to icon rail
- Desktop: full two-panel layout (sidebar + chat)

---

## 6. Architecture

```
User
 └── Firebase Auth
      └── Next.js 15 App
           ├── AWS S3 (file storage)
           ├── Document Processing Pipeline
           │    ├── Text Extraction
           │    ├── Chunking
           │    ├── Embeddings
           │    └── pgvector (Supabase)
           └── LangChain → Groq API → Qwen 3 32B
                └── Streaming Response → Frontend
```

---

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 15, TypeScript, Tailwind CSS, shadcn/ui, Framer Motion |
| Backend | Next.js Route Handlers |
| AI Orchestration | LangChain |
| AI Model | Groq — Qwen 3 32B |
| Auth | Firebase Authentication (Google Sign-In) |
| Database | Supabase (PostgreSQL) |
| Vector Store | pgvector (within Supabase) |
| File Storage | AWS S3 |

---

## 8. Database Schema

| Table | Key Fields |
|---|---|
| `users` | id, firebase_uid, email, name, avatar_url, created_at |
| `projects` | id, user_id, title, description, created_at |
| `documents` | id, project_id, filename, file_url, file_type, upload_date |
| `document_chunks` | id, document_id, chunk_text, chunk_index |
| `embeddings` | id, chunk_id, embedding_vector |
| `chats` | id, project_id, title, created_at |
| `messages` | id, chat_id, role, content, created_at |
| `artifacts` | id, project_id, title, type, content, created_at |

---

## 9. RAG Pipeline

1. Upload Document
2. Extract Text
3. Clean Text
4. Chunk Content
5. Generate Embeddings
6. Store Vectors (pgvector)
7. User Query
8. Similarity Search
9. Retrieve Relevant Chunks
10. Construct Prompt
11. Qwen 3 32B (via Groq)
12. Stream Response to Frontend

---

## 10. Folder Structure

```
arc/
├── app/
│   ├── (landing)/          # Landing page
│   ├── (auth)/             # Sign in / Sign up
│   ├── projects/           # Projects dashboard
│   └── chat/[id]/          # Chat workspace
├── components/
├── features/
│   ├── auth/
│   ├── projects/
│   ├── documents/
│   ├── chat/
│   ├── artifacts/
│   └── research/
├── lib/
│   ├── firebase/
│   ├── supabase/
│   ├── aws/
│   ├── langchain/
│   └── groq/
├── database/
├── types/
├── hooks/
├── public/
└── docs/
```

---

## 11. Security

- Authenticated routes only
- Row Level Security (RLS) on Supabase
- Signed S3 URLs for file access
- Project-level data isolation
- Environment variable protection
- Input validation on all endpoints

---

## 12. Performance

- Streaming AI responses
- Chunked document processing
- Server-side caching
- Lazy loading
- Efficient vector retrieval

---

## 13. Future Roadmap (V2)

- Multi-document reasoning
- Citation support with source highlighting
- Deep research mode
- Team collaboration
- Voice interaction
- Knowledge graph generation
- Legal document analysis
- Research agent workflows
- AI-powered workspace memory
