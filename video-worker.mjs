import video from './dist/game-video/pangea.json'

// The static binding can return the full MP4 to a byte-range request.
// Stream the requested interval without buffering the full video in the isolate.
function interval(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim())
  if (!match || !(match[1] || match[2])) return null
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  return { start, end }
}

function sliceStream(body, start, length) {
  const { readable, writable } = new FixedLengthStream(length)
  const reader = body.getReader()
  const writer = writable.getWriter()
  async function copy() {
    try {
      while (length > 0) {
        const { value, done } = await reader.read()
        if (done) throw new Error('Unexpected end of video')
        const skip = Math.min(start, value.byteLength)
        start -= skip
        const part = value.subarray(skip, skip + length)
        if (part.byteLength) await writer.write(part)
        length -= part.byteLength
      }
      await writer.close()
    } catch (error) {
      await writer.abort(error).catch(() => {})
    } finally {
      await reader.cancel().catch(() => {})
    }
  }
  void copy()
  return readable
}

export default {
  async fetch(request, env) {
    const result = await env.ASSETS.fetch(request)
    if (new URL(request.url).pathname !== '/game-video/pangea.mp4' ||
        result.status !== 200 || !result.headers.get('Content-Type')?.startsWith('video/mp4')) return result
    const size = Number(result.headers.get('Content-Length') ?? video.size)
    if (!Number.isSafeInteger(size) || size < 1 || result.headers.has('Content-Encoding')) return result
    const headers = new Headers(result.headers)
    headers.set('Accept-Ranges', 'bytes')
    const validator = request.headers.get('If-Range')
    const range = request.headers.get('Range')
    const partial = request.method === 'GET' && range && result.body &&
      (!validator || validator === headers.get('ETag') || validator === headers.get('Last-Modified'))
    const span = partial && interval(range, size)
    if (!span) return new Response(result.body, { headers })
    const { start, end } = span
    if (start > end) {
      await result.body.cancel()
      return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + size } })
    }
    const length = end - start + 1
    headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
    headers.set('Content-Length', String(length))
    const body = length === size ? result.body : sliceStream(result.body, start, length)
    return new Response(body, { status: 206, headers })
  }
}
