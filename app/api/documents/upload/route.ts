import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'
import { uploadFile } from '@/lib/aws/s3'
import { processDocumentSafe } from '@/lib/pipeline/process'
import { v4 as uuidv4 } from 'uuid'

export async function POST(request: NextRequest) {
  const firebaseUid = request.headers.get('X-Firebase-UID')

  if (!firebaseUid) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const projectId = formData.get('projectId') as string | null

    if (!file || !projectId) {
      return NextResponse.json({ error: 'Missing file or projectId' }, { status: 400 })
    }

    const ext = file.name.split('.').pop()?.toLowerCase()
    if (!ext || !['pdf', 'docx'].includes(ext)) {
      return NextResponse.json({ error: 'Only PDF and DOCX files are allowed' }, { status: 400 })
    }

    if (file.size > 20 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds 20MB limit' }, { status: 400 })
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

    const key = `uploads/${user.id}/${uuidv4()}-${file.name}`
    const fileBuffer = Buffer.from(await file.arrayBuffer())
    const fileType = ext as 'pdf' | 'docx'

    await uploadFile(fileBuffer, key, file.type)

    const { data: documentRecord, error: docError } = await supabase
      .from('documents')
      .insert({
        project_id: projectId,
        filename: file.name,
        file_url: key,
        file_type: fileType,
      })
      .select()
      .single()

    if (docError || !documentRecord) {
      return NextResponse.json({ error: 'Failed to save document record' }, { status: 500 })
    }

    await processDocumentSafe(documentRecord.id, fileBuffer, fileType)

    return NextResponse.json({
      document_id: documentRecord.id,
      filename: file.name,
      status: 'ready',
    })
  } catch (err) {
    console.error('Upload error:', err instanceof Error ? err.message : String(err), err instanceof Error ? err.stack : '')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
