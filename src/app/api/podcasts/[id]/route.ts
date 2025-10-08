import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserFromAPI } from '@/lib/user-sync'
import { supabaseAdmin } from '@/lib/supabase'
import { deleteFile } from '@/lib/s3'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUserFromAPI(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const podcastId = params.id

    // Fetch podcast with user authorization check
    const { data: podcast, error } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (error || !podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    // Fetch cover arts for this podcast
    const { data: coverArts, error: coverArtsError } = await supabaseAdmin
      .from('cover_arts')
      .select('*')
      .eq('podcast_id', podcastId)
      .order('created_at', { ascending: false })

    if (coverArtsError) {
      console.error('Error fetching cover arts:', coverArtsError)
    }

    return NextResponse.json({
      podcast,
      coverArts: coverArts || []
    })

  } catch (error) {
    console.error('Error fetching podcast:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUserFromAPI(request)

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const podcastId = params.id

    // Fetch podcast to verify ownership and get file info
    const { data: podcast, error } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (error || !podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    // Delete cover arts and associated S3 files
    const { data: coverArts } = await supabaseAdmin
      .from('cover_arts')
      .select('image_key')
      .eq('podcast_id', podcastId)

    if (coverArts) {
      for (const coverArt of coverArts) {
        if (coverArt.image_key) {
          try {
            await deleteFile(coverArt.image_key)
          } catch (s3Error) {
            console.error('Error deleting cover art file from S3:', s3Error)
          }
        }
      }
    }

    // Delete cover arts from database
    await supabaseAdmin
      .from('cover_arts')
      .delete()
      .eq('podcast_id', podcastId)

    // Delete audio file from S3 if exists
    if (podcast.audio_file_key) {
      try {
        await deleteFile(podcast.audio_file_key)
      } catch (s3Error) {
        console.error('Error deleting audio file from S3:', s3Error)
      }
    }

    // Delete podcast from database
    const { error: deleteError } = await supabaseAdmin
      .from('podcasts')
      .delete()
      .eq('id', podcastId)

    if (deleteError) {
      console.error('Error deleting podcast:', deleteError)
      return NextResponse.json({ error: 'Failed to delete podcast' }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('Error deleting podcast:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}