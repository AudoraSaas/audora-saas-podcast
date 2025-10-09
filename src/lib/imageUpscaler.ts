import { createCanvas, loadImage } from 'canvas'

export async function upscaleImage(
  imageBuffer: Buffer,
  targetWidth: number = 1400,
  targetHeight: number = 1400
): Promise<Buffer> {
  try {
    // Load the image
    const image = await loadImage(imageBuffer)

    // Create a canvas with the target dimensions
    const canvas = createCanvas(targetWidth, targetHeight)
    const ctx = canvas.getContext('2d')

    // Enable image smoothing for better quality
    ctx.imageSmoothingEnabled = true

    // Draw the image scaled to the target dimensions
    ctx.drawImage(image, 0, 0, targetWidth, targetHeight)

    // Convert to buffer
    return canvas.toBuffer('image/png')
  } catch (error) {
    console.error('Error upscaling image:', error)
    throw new Error('Failed to upscale image')
  }
}

export async function resizeImageForApplePodcasts(
  imageBuffer: Buffer,
  targetSize: number = 1400
): Promise<Buffer> {
  return upscaleImage(imageBuffer, targetSize, targetSize)
}