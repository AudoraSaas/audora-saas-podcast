import { NextRequest, NextResponse } from 'next/server'
import { getAuth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import { uploadFile, generateUserFileKey } from '@/lib/s3'
import jsPDF from 'jspdf'
import { formatDateISO } from '@/lib/date-utils'

export async function GET(request: NextRequest) {
  try {
    const { userId } = getAuth(request)

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const podcastId = searchParams.get('podcastId')
    const format = searchParams.get('format') as 'txt' | 'pdf'

    if (!podcastId || !format) {
      return NextResponse.json({ error: 'Podcast ID and format are required' }, { status: 400 })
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

    // Get podcast from database
    const { data: podcast, error: podcastError } = await supabaseAdmin
      .from('podcasts')
      .select('*')
      .eq('id', podcastId)
      .eq('user_id', user.id)
      .single()

    if (podcastError || !podcast) {
      return NextResponse.json({ error: 'Podcast not found' }, { status: 404 })
    }

    if (!podcast.transcript) {
      return NextResponse.json({ error: 'No transcript available' }, { status: 400 })
    }

    let fileBuffer: Buffer
    let contentType: string
    let fileName: string

    if (format === 'txt') {
      // Create plain text transcript
      const textContent = `Title: ${podcast.title || 'Untitled Podcast'}\n\n${podcast.transcript}`
      fileBuffer = Buffer.from(textContent, 'utf-8')
      contentType = 'text/plain'
      fileName = `${podcast.title || 'transcript'}-${podcastId}.txt`
    } else if (format === 'pdf') {
      // Create PDF transcript
      const doc = new jsPDF()

      // Add title
      doc.setFontSize(20)
      doc.text(podcast.title || 'Untitled Podcast', 20, 30)

      // Add date
      doc.setFontSize(12)
      doc.text(`Generated on ${formatDateISO(new Date())}`, 20, 45)

      // Add transcript content
      doc.setFontSize(12)
      const splitText = doc.splitTextToSize(podcast.transcript, 170)
      doc.text(splitText, 20, 60)

      fileBuffer = Buffer.from(doc.output('arraybuffer'))
      contentType = 'application/pdf'
      fileName = `${podcast.title || 'transcript'}-${podcastId}.pdf`
    } else {
      return NextResponse.json({ error: 'Invalid format' }, { status: 400 })
    }

    // Log download history
    await supabaseAdmin
      .from('download_history')
      .insert([
        {
          user_id: user.id,
          podcast_id: podcastId,
          file_type: 'transcript',
          format: format,
          downloaded_at: new Date().toISOString()
        }
      ])

    // Upload to S3 for storage (optional)
    const fileKey = generateUserFileKey(user.id, 'exports', fileName)
    await uploadFile(fileKey, fileBuffer, contentType)

    // Return file for download
    return new NextResponse(fileBuffer as any, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    })

  } catch (error) {
    console.error('Transcript download error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}