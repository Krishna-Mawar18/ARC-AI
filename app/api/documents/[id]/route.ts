import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { deleteFile } from '@/lib/aws/s3'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  try {
    const supabase = getSupabaseServerClient()

    const { data: doc } = await supabase
      .from('documents')
      .select('file_url')
      .eq('id', id)
      .single()

    if (!doc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    const fileKey = doc.file_url

    const { error: chunkError } = await supabase
      .from('document_chunks')
      .delete()
      .eq('document_id', id)

    if (chunkError) {
      console.error('Failed to delete chunks:', chunkError)
    }

    const { error: docError } = await supabase
      .from('documents')
      .delete()
      .eq('id', id)

    if (docError) {
      return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    }

    try {
      await deleteFile(fileKey)
    } catch (s3Error) {
      console.error('Failed to delete file from S3:', s3Error)
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Delete error:', err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
