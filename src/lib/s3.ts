import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
})

const bucketName = process.env.AWS_S3_BUCKET_NAME!

export async function uploadFile(
  key: string,
  body: Buffer | Uint8Array | Blob | string,
  contentType: string
) {
  const command = new PutObjectCommand({
    Bucket: bucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
  })

  await s3Client.send(command)

  return {
    key,
    publicUrl: `https://${bucketName}.s3.${process.env.AWS_REGION!}.amazonaws.com/${key}`,
    url: `https://${bucketName}.s3.${process.env.AWS_REGION!}.amazonaws.com/${key}` // Keep for backward compatibility
  }
}

export async function getSignedFileUrl(key: string, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key,
  })

  return await getSignedUrl(s3Client, command, { expiresIn })
}

export async function getAccessibleUrl(key: string, publicUrl?: string) {
  // First try to use the public URL (if it exists and accessible)
  if (publicUrl) {
    try {
      // Test if the public URL is accessible
      const response = await fetch(publicUrl, { method: 'HEAD' })
      if (response.ok) {
        return publicUrl
      }
    } catch (error) {
      console.log('Public URL not accessible, falling back to presigned URL:', error)
    }
  }

  // Fallback to presigned URL
  try {
    const presignedUrl = await getSignedFileUrl(key)
    return presignedUrl
  } catch (error) {
    console.error('Failed to generate presigned URL:', error)
    throw error
  }
}

export async function deleteFile(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: bucketName,
    Key: key,
  })

  await s3Client.send(command)
}

export function generateUserFileKey(userId: string, fileType: 'audio' | 'images' | 'exports', fileName: string) {
  return `users/${userId}/${fileType}/${fileName}`
}