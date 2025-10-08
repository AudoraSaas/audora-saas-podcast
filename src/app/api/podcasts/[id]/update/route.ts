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
    const { title, summary, transcript } = await request.json()

    // Verify podcast ownership
    const { data: podcast, error } = await supabaseAdmin
      .from('podcasts')
      .select('id')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (error || !podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    // Update podcast with provided fields
    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (summary !== undefined) updateData.summary = summary
    if (transcript !== undefined) updateData.transcript = transcript
    if (title !== undefined) updateData.seo_title = title // Also update SEO title when title is updated

    const { data: updatedPodcast, error: updateError } = await supabaseAdmin
      .from('podcasts')
      .update(updateData)
      .eq('id', podcastId)
      .select()
      .single()

    if (updateError) {
      console.error('Error updating podcast:', updateError)
      return NextResponse.json({ error: 'Failed to update podcast' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      podcast: updatedPodcast
    })

  } catch (error) {
    console.error('Error updating podcast:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}