import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseServerClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const { firebase_uid, email, name, avatar_url } = await request.json()

    if (!firebase_uid || !email || !name) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = getSupabaseServerClient()

    const { data: existingUser } = await supabase
      .from('users')
      .select('*')
      .eq('firebase_uid', firebase_uid)
      .maybeSingle()

    if (existingUser) {
      const { data: updatedUser, error: updateError } = await supabase
        .from('users')
        .update({ email, name, avatar_url })
        .eq('firebase_uid', firebase_uid)
        .select()
        .single()

      if (updateError) {
        return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
      }

      return NextResponse.json({ user: updatedUser })
    }

    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({ firebase_uid, email, name, avatar_url })
      .select()
      .single()

    if (insertError) {
      console.error('Sync insert error:', JSON.stringify(insertError))
      return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
    }

    return NextResponse.json({ user: newUser })
  } catch (err) {
    console.error('Sync internal error:', err instanceof Error ? err.message : String(err))
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
