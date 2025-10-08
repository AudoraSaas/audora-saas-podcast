import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserFromAPI } from '@/lib/user-sync'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUserFromAPI(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const podcastId = params.id
    const { coverArtId } = await request.json()

    if (!coverArtId) {
      return NextResponse.json({ error: 'Cover art ID is required' }, { status: 400 })
    }

    // Verify podcast ownership
    const { data: podcast } = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (!podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    // Verify cover art belongs to this podcast
    const { data: coverArt } = await supabaseAdmin
      .from('cover_arts')
      .select('id')
      .eq('id', coverArtId)
      .eq('podcast_id', podcastId)
      .single()

    if (!coverArt) {
      return NextResponse.json({ error: 'Cover art not found' }, { status: 404 })
    }

    // Unselect all cover arts for this podcast
    await supabaseAdmin
      .from('cover_arts')
      .update({ is_selected: false })
      .eq('podcast_id', podcastId)

    // Select the specified cover art
    const { error: updateError } = await supabaseAdmin
      .from('cover_arts')
      .update({ is_selected: true })
      .eq('id', coverArtId)

    if (updateError) {
      console.error('Error selecting cover art:', updateError)
      return NextResponse.json({ error: 'Failed to select cover art' }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error selecting cover art:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}