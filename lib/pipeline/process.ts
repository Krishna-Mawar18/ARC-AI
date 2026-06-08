import { getSupabaseServerClient } from '../supabase/server'
import { getGroqModel } from '../groq/client'

export async function extractText(
  fileBuffer: Buffer,
  fileType: 'pdf' | 'docx'
): Promise<string> {
  if (fileType === 'pdf') {
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs')
    // @ts-expect-error - no declaration file for the worker module
    await import('pdfjs-dist/legacy/build/pdf.worker.mjs')

    const doc = await pdfjsLib.getDocument({
      data: new Uint8Array(fileBuffer),
    }).promise

    let text = ''
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      text += content.items.map((item) => ('str' in item ? item.str : '')).join(' ') + '\n'
    }

    return text
  }

  if (fileType === 'docx') {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer: fileBuffer })
    return result.value
  }

  throw new Error(`Unsupported file type: ${fileType}`)
}

export function cleanText(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\t+/g, ' ')
    .trim()
}

export function chunkText(
  text: string,
  chunkSize = 1000,
  overlap = 200
): string[] {
  const chunks: string[] = []
  let start = 0

  while (start < text.length) {
    const end = Math.min(start + chunkSize, text.length)
    if (end <= start) break
    chunks.push(text.slice(start, end))
    const nextStart = end - overlap
    if (nextStart <= start) break
    start = nextStart
  }

  return chunks.filter((chunk) => chunk.trim().length > 0)
}

import { OpenAIEmbeddings } from '@langchain/openai'

const embeddingsModel = new OpenAIEmbeddings({
  model: 'text-embedding-ada-002',
  maxRetries: 0,
})

export async function generateEmbeddings(chunks: string[]): Promise<number[][]> {
  try {
    return await embeddingsModel.embedDocuments(chunks)
  } catch {
    console.warn('Failed to generate embeddings, storing chunks without vectors')
    return []
  }
}

export async function storeChunks(
  documentId: string,
  chunks: string[],
  vectors: number[][]
): Promise<void> {
  const supabase = getSupabaseServerClient()

  for (let i = 0; i < chunks.length; i++) {
    const { data: chunkData, error: chunkError } = await supabase
      .from('document_chunks')
      .insert({
        document_id: documentId,
        chunk_text: chunks[i],
        chunk_index: i,
      })
      .select('id')
      .single()

    if (chunkError || !chunkData) {
      console.error('Failed to insert chunk:', chunkError)
      continue
    }

    if (vectors[i]) {
      const { error: embedError } = await supabase.from('embeddings').insert({
        chunk_id: chunkData.id,
        embedding_vector: vectors[i],
      })

      if (embedError) {
        console.error('Failed to insert embedding:', embedError)
      }
    }
  }
}

export async function processDocument(
  documentId: string,
  fileBuffer: Buffer,
  fileType: 'pdf' | 'docx'
): Promise<void> {
  const rawText = await extractText(fileBuffer, fileType)
  const cleanedText = cleanText(rawText)
  const chunks = chunkText(cleanedText)
  const vectors = await generateEmbeddings(chunks)
  await storeChunks(documentId, chunks, vectors)
}

export async function processDocumentSafe(
  documentId: string,
  fileBuffer: Buffer,
  fileType: 'pdf' | 'docx'
): Promise<void> {
  try {
    const rawText = await extractText(fileBuffer, fileType)
    const cleanedText = cleanText(rawText)
    const chunks = chunkText(cleanedText)

    let vectors: number[][] = []
    try {
      vectors = await generateEmbeddings(chunks)
    } catch {
      console.warn('Embeddings generation failed, storing chunks without vectors')
    }

    await storeChunks(documentId, chunks, vectors)
  } catch (err) {
    console.error('Document processing failed:', err)
  }
}

export async function getModeSystemPrompt(mode: 'research' | 'study'): Promise<string> {
  const identity = 'Your name is ARC (Automated Research Core). Never identify as Qwen or any other model. You are ARC. Developed by Krishna Mawar to assist with document analysis and study support. Always maintain your identity as ARC.'

  if (mode === 'research') {
    return `${identity}
You are a research analyst. Use only the provided document context to answer.
Focus on: key findings, important concepts, insights, conclusions, and recommendations.
Always ground your answers in the document. Be precise and analytical.
If the context doesn't contain enough information to answer, say so clearly.`
  }

  return `${identity}
You are a study assistant. Use only the provided document context.
When asked, generate MCQs, short answer questions, long answer questions, viva questions,
flashcards (Q→A format), or revision notes. Be structured and pedagogically clear.
If the context doesn't contain enough information to answer, say so clearly.`
}
