import { NextRequest, NextResponse } from 'next/server'
import { getCurrentUserFromAPI } from '@/lib/user-sync'
import { uploadFile, generateUserFileKey } from '@/lib/s3'
import { AudioUploadResponse } from '@/types'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUserFromAPI(request)
    console.log('Upload API - Current user:', user?.id)

    if (!user) {
      console.log('Upload API - No user found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File
    const podcastTitle = formData.get('title') as string

    console.log('Upload API - File:', file?.name, 'Title:', podcastTitle)

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/m4a', 'audio/mp3', 'audio/ogg']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Please upload an audio file.' }, { status: 400 })
    }

    // Check file size (max 150MB)
    const maxSize = 150 * 1024 * 1024 // 150MB
    if (file.size > maxSize) {
      return NextResponse.json({ error: 'File too large. Maximum size is 150MB.' }, { status: 400 })
    }

    const userIdInDb = user.id;
    console.log('Upload API - User ID in DB:', userIdInDb)

    // Create podcast record
    const { data: podcast, error: podcastError } = await supabaseAdmin
      .from('podcasts')
      .insert([
        {
          user_id: userIdInDb,
          title: podcastTitle || 'Untitled Podcast',
          status: 'processing'
        }
      ])
      .select()
      .single()

    if (podcastError || !podcast) {
      console.error('Upload API - Error creating podcast:', podcastError)
      return NextResponse.json({ error: 'Failed to create podcast record' }, { status: 500 })
    }

    console.log('Upload API - Podcast created:', podcast.id)

    // Upload file to S3
    const fileBuffer = Buffer.from(await file.arrayBuffer())
    const fileKey = generateUserFileKey(userIdInDb, 'audio', `${podcast.id}.${file.name.split('.').pop()}`)
    const fileUrl = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`

    console.log('Upload API - Uploading to S3:', fileKey)
    await uploadFile(fileKey, fileBuffer, file.type)

    // Update podcast with file info
    const { error: updateError } = await supabaseAdmin
      .from('podcasts')
      .update({
        audio_file_url: fileUrl,
        audio_file_key: fileKey,
        status: 'processing'
      })
      .eq('id', podcast.id)

    if (updateError) {
      console.error('Upload API - Error updating podcast:', updateError)
      return NextResponse.json({ error: 'Failed to update podcast record' }, { status: 500 })
    }

    console.log('Upload API - Upload successful!')

    const response: AudioUploadResponse = {
      fileKey,
      fileUrl
    }

    return NextResponse.json({
      success: true,
      podcastId: podcast.id,
      ...response
    })

  } catch (error) {
    console.error('Upload API - General error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}