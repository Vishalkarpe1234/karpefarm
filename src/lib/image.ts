const MAX_SIDE = 1200

/**
 * Shrinks a chosen photo in the browser and returns it as a JPEG data URL.
 * Photos are stored in the database, and Vercel rejects requests and responses
 * over 4.5MB, so full-size phone photos would break saving and product lists.
 */
export async function readPhoto(input: HTMLInputElement, maxSide = MAX_SIDE): Promise<string | null> {
  const file = input.files?.[0]
  input.value = '' // lets the same file be chosen again
  if (!file) return null

  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale))
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff' // JPEG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.8)
  } catch {
    throw new Error('Could not read this photo. Please use a JPG or PNG image.')
  } finally {
    URL.revokeObjectURL(url)
  }
}
