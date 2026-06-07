import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseClient } from '@/lib/supabase/client'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getGroqModel } from '@/lib/groq/client'
import { SystemMessage, HumanMessage } from '@langchain/core/messages'
import type { Artifact } from '@/types'

const artifactPrompts: Record<Artifact['type'], string> = {
  summary:
    'Generate a comprehensive summary of the document with key points, main arguments, and conclusions. Format in markdown with sections.',
  study_guide:
    'Create a structured study guide with sections, key concepts, definitions, and review questions. Format in markdown.',
  research_report:
    'Generate a research report with abstract, methodology, findings, analysis, and conclusions. Format in markdown.',
  flashcards:
    'Generate 15 flashcards in the following format:\n\n**Q:** [Question]\n**A:** [Answer]\n\nCover the most important concepts from the document.',
  question_bank:
    'Generate 10 multiple choice questions, 5 short answer questions, and 3 long answer questions. Format in markdown with clear sections.',
}

export async function POST(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { projectId, type } = (await request.json()) as {
      projectId: string
      type: Artifact['type']
    }

    if (!projectId || !type) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const validTypes: Artifact['type'][] = [
      'summary',
      'study_guide',
      'research_report',
      'flashcards',
      'question_bank',
    ]

    if (!validTypes.includes(type)) {
      return NextResponse.json({ error: 'Invalid artifact type' }, { status: 400 })
    }

    const supabaseServer = getSupabaseServerClient()

    const { data: user } = await supabaseServer
      .from('users')
      .select('id')
      .eq('firebase_uid', firebaseUid)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { data: docIds } = await supabaseServer
      .from('documents')
      .select('id')
      .eq('project_id', projectId)

    const ids = docIds?.map((d: { id: string }) => d.id) || []

    let docChunks: { chunk_text: string }[] | null = null
    if (ids.length > 0) {
      const result = await supabaseServer
        .from('document_chunks')
        .select('chunk_text')
        .in('document_id', ids)
        .limit(20)
      docChunks = result.data
    }

    const context =
      docChunks?.map((c: { chunk_text: string }) => c.chunk_text).join('\n\n') ||
      'No document content available.'

    const model = getGroqModel()

    const messages = [
      new SystemMessage(
        `You are an AI assistant generating educational content. Use only the provided document context.\n\n${artifactPrompts[type]}`
      ),
      new HumanMessage(`Document context:\n\n${context}\n\nGenerate the ${type.replace(/_/g, ' ')}.`),
    ]

    const response = await model.invoke(messages)
    const content = response.content as string

    const title = type === 'summary'
      ? 'Document Summary'
      : type === 'study_guide'
        ? 'Study Guide'
        : type === 'research_report'
          ? 'Research Report'
          : type === 'flashcards'
            ? 'Flashcards'
            : 'Question Bank'

    const { data: artifact, error } = await supabaseServer
      .from('artifacts')
      .insert({
        project_id: projectId,
        title: `${title} - ${new Date().toLocaleDateString()}`,
        type,
        content,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: 'Failed to save artifact' }, { status: 500 })
    }

    return NextResponse.json({ artifact })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
