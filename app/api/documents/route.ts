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

  const { data: documents, error } = await supabase
    .from('documents')
    .select('*')
    .eq('project_id', projectId)
    .order('upload_date', { ascending: false })

  if (error) {
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
  }

  return NextResponse.json({ documents })
}
