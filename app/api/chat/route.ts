import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getGroqModel } from '@/lib/groq/client'
import { getModeSystemPrompt } from '@/lib/pipeline/process'
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages'
import type { Message } from '@/types'

export async function POST(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const { message, projectId, mode, history } = await request.json() as {
      message: string
      projectId: string
      mode: 'research' | 'study'
      history: Message[]
    }

    if (!message || !projectId || !mode) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabase = getSupabaseServerClient()

    const { data: user } = await supabase
      .from('users')
      .select('id')
      .eq('firebase_uid', firebaseUid)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    let context = ''

    try {
      const { OpenAIEmbeddings } = await import('@langchain/openai')
      const embeddings = new OpenAIEmbeddings({
        model: 'text-embedding-ada-002',
      })

      const [queryVector] = await embeddings.embedDocuments([message])

      const { data: chunks } = await supabase.rpc('match_documents', {
        query_embedding: queryVector,
        match_threshold: 0.7,
        match_count: 8,
        project_id: projectId,
      })

      if (chunks && chunks.length > 0) {
        context = chunks.map((c: { chunk_text: string }) => c.chunk_text).join('\n\n')
      }
    } catch {
      const { data: docIds } = await supabase
        .from('documents')
        .select('id')
        .eq('project_id', projectId)

      if (docIds && docIds.length > 0) {
        const ids = docIds.map((d: { id: string }) => d.id)

        const { data: docChunks } = await supabase
          .from('document_chunks')
          .select('chunk_text')
          .in('document_id', ids)
          .limit(8)

        if (docChunks && docChunks.length > 0) {
          context = docChunks.map((c: { chunk_text: string }) => c.chunk_text).join('\n\n')
        }
      }
    }

    const systemPrompt = await getModeSystemPrompt(mode)

    const messages = [
      new SystemMessage(`${systemPrompt}\n\nDocument context:\n${context || 'No document context available.'}`),
      ...history.slice(-6).map((m) =>
        m.role === 'user'
          ? new HumanMessage(m.content)
          : new AIMessage(m.content)
      ),
      new HumanMessage(message),
    ]

    const model = getGroqModel()
    const stream = await model.stream(messages)

    let chatId = ''

    const { data: existingChat } = await supabase
      .from('chats')
      .select('id')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (existingChat) {
      chatId = existingChat.id
    } else {
      const { data: newChat } = await supabase
        .from('chats')
        .insert({
          project_id: projectId,
          title: message.slice(0, 100),
        })
        .select('id')
        .single()

      if (newChat) {
        chatId = newChat.id
      }
    }

    await supabase.from('messages').insert({
      chat_id: chatId,
      role: 'user',
      content: message,
    })

    const encoder = new TextEncoder()
    const readableStream = new ReadableStream({
      start(controller) {
        let fullResponse = ''

        const processStream = async () => {
          try {
            for await (const chunk of stream) {
              const text = chunk.content as string
              fullResponse += text
              controller.enqueue(encoder.encode(text))
            }
          } catch {
            const errorMsg = '\n\n*An error occurred during generation.*'
            fullResponse += errorMsg
            controller.enqueue(encoder.encode(errorMsg))
          } finally {
            controller.close()

            if (fullResponse) {
              try {
                await supabase.from('messages').insert({
                  chat_id: chatId,
                  role: 'assistant',
                  content: fullResponse,
                })
              } catch {
                // Fire-and-forget: non-critical save
              }
            }
          }
        }

        processStream()
      },
    })

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Transfer-Encoding': 'chunked',
      },
    })
  } catch (err) {
    console.error('Chat error:', err instanceof Error ? err.message : String(err))
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
