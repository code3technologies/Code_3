import { BlobNotFoundError, get } from '@vercel/blob'
import type { PayloadRequest } from 'payload'

// Serves files from the private Vercel Blob store (resumes, cover letters,
// complaint attachments). The storage plugin's own file handler checks the file
// with the private token but then downloads it with a plain fetch and no token,
// which the private store rejects - so in the admin the file just kept
// "loading". @vercel/blob's get() with access: 'private' sends the token.
//
// Registered as a collection upload handler, which runs before the plugin's.
// Returning nothing (no token configured) falls through to the plugin.
const notFound = () => new Response(null, { status: 404, statusText: 'Not Found' })

const serve = async (req: PayloadRequest, filename: string, token: string): Promise<Response> => {
  try {
    // Encode like the plugin does for head(): names can contain spaces, # or ?.
    const result = await get(encodeURIComponent(filename), {
      access: 'private',
      token,
      ifNoneMatch: req.headers.get('if-none-match') || undefined,
    })
    if (!result) return notFound()
    if (result.statusCode === 304) return new Response(null, { status: 304 })

    const { blob, stream } = result
    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': blob.contentType,
        'Content-Length': String(blob.size),
        'Content-Disposition': blob.contentDisposition,
        ETag: blob.etag,
        // Personal documents: never cache in shared caches.
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (err) {
    if (err instanceof BlobNotFoundError) return notFound()
    req.payload.logger.error({ err, msg: 'privateBlobFileHandler failed' })
    return new Response('Internal Server Error', { status: 500 })
  }
}

export const privateBlobFileHandler = (
  req: PayloadRequest,
  { params }: { params: { filename: string } },
): Promise<Response> | void => {
  const token = process.env.COMPLAINTS_BLOB_TOKEN
  if (!token || !params?.filename) return
  return serve(req, params.filename, token)
}
