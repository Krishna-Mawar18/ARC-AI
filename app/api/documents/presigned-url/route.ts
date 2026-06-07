import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { getPresignedUrl } from '@/lib/aws/s3'

export async function GET(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const documentId = searchParams.get('id')

  if (!documentId) {
    return NextResponse.json({ error: 'Missing document id' }, { status: 400 })
  }

  try {
    const supabase = getSupabaseServerClient()

    const { data: doc } = await supabase
      .from('documents')
      .select('file_url')
      .eq('id', documentId)
      .single()

    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const url = await getPresignedUrl(doc.file_url)

    return NextResponse.json({ url })
  } catch (err) {
    console.error('Presigned URL error:', err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: 'Failed to generate URL' }, { status: 500 })
  }
}
