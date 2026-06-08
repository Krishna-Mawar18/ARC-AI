import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'Missing projectId' }, { status: 400 })
  }

  const supabase = getSupabaseServerClient()

  const { data: chats } = await supabase
    .from('chats')
    .select('id')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(1)

  if (!chats || chats.length === 0) {
    return NextResponse.json({ messages: [] })
  }

  const { data: messages, error } = await supabase
    .from('messages')
    .select('*')
    .eq('chat_id', chats[0].id)
    .order('created_at', { ascending: true })

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }

  return NextResponse.json({ messages })
}

export async function DELETE(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const projectId = searchParams.get('projectId')

  if (!projectId) {
    return NextResponse.json({ error: 'Missing projectId' }, { status: 400 })
  }

  const supabase = getSupabaseServerClient()

  const { data: chats } = await supabase
    .from('chats')
    .select('id')
    .eq('project_id', projectId)
    .order('created_at', { ascending: false })
    .limit(1)

  if (!chats || chats.length === 0) {
    return NextResponse.json({ success: true })
  }

  const { error: msgError } = await supabase
    .from('messages')
    .delete()
    .eq('chat_id', chats[0].id)

  if (msgError) {
    return NextResponse.json({ error: 'Failed to clear messages' }, { status: 500 })
  }

  const { error: chatError } = await supabase
    .from('chats')
    .delete()
    .eq('id', chats[0].id)

  if (chatError) {
    return NextResponse.json({ error: 'Failed to clear chat' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
