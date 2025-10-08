import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { getSignedFileUrl } from '@/lib/s3'
import { ImageResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const coverArtId = searchParams.get('coverArtId')
    const format = searchParams.get('format') as 'png' | 'jpg'

    if (!coverArtId || !format) {
      return NextResponse.json({ error: 'Cover art ID and format are required' }, { status: 400 })
    }

    // Get user from database
    const { data: user } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('clerk_user_id', userId)
      .single()

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Get cover art from database
    const { data: coverArt, error: coverArtError } = await supabaseAdmin
      .from('cover_arts')
      .select(`
        *,
        podcasts!inner(user_id)
      `)
      .eq('id', coverArtId)
      .eq('podcasts.user_id', user.id)
      .single()

    if (coverArtError || !coverArt) {
      return NextResponse.json({ error: 'Cover art not found' }, { status: 404 })
    }

    if (!coverArt.image_key) {
      return NextResponse.json({ error: 'Cover art file not found' }, { status: 400 })
    }

    // Get signed URL for cover art
    const imageUrl = await getSignedFileUrl(coverArt.image_key, 3600)

    // Download the image
    const imageResponse = await fetch(imageUrl)
    if (!imageResponse.ok) {
      return NextResponse.json({ error: 'Failed to fetch cover art' }, { status: 500 })
    }

    const imageBuffer = Buffer.from(await imageResponse.arrayBuffer())

    // Convert format if needed (simplified - in production you'd use a proper image processing library)
    let contentType: string
    let fileName: string

    if (format === 'png') {
      contentType = 'image/png'
      fileName = `cover-art-${coverArtId}.png`
    } else if (format === 'jpg') {
      contentType = 'image/jpeg'
      fileName = `cover-art-${coverArtId}.jpg`
    } else {
      return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
    }

    // Log download history
    await supabaseAdmin
      .from('download_history')
      .insert([
        {
          user_id: user.id,
          podcast_id: coverArt.podcast_id,
          file_type: 'cover_art',
          format: format,
          downloaded_at: new Date().toISOString()
        }
      ])

    // Return image for download
    return new NextResponse(imageBuffer as any, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': imageBuffer.length.toString(),
      },
    })

  } catch (error) {
    console.error('Cover art download error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}