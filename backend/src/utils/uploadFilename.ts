import { Buffer } from 'node:buffer'
import path from 'node:path'

/** Multer gives UTF-8 filenames as latin1; decode and keep the extension when truncating. */
export function decodeUploadFilename(originalname: string, maxLength = 80): string {
  const decoded = Buffer.from(originalname, 'latin1').toString('utf8')
  if (decoded.length <= maxLength)
    return decoded

  const ext = path.extname(decoded)
  const maxBase = Math.max(1, maxLength - ext.length)
  return `${decoded.slice(0, maxBase)}${ext}`
}

/** Prefer display name, but repair truncated/mismatched extensions using the stored filename. */
export function resolveImageDisplayName(name: string | undefined, filename: string): string {
  if (name == null || name === '')
    return filename

  const ext = path.extname(filename)
  if (ext === '' || name.toLowerCase().endsWith(ext.toLowerCase()))
    return name

  const base = path.basename(name, path.extname(name))
  return `${base}${ext}`
}
