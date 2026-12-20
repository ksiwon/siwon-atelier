import manifest from './dist/game-video/sizes.json'

function interval(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(header.trim())
  if (!match || !(match[1] || match[2])) return null
  // RFC 9110 14.1.1: last < first is an invalid range, so ignore Range and send the whole file.
  if (match[1] && match[2] && Number(match[2]) < Number(match[1])) return null
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]))
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1
  return { start, end }
}

// Hold just the current stream chunk and stop on client disconnect, including
// during a seek. The static binding itself may ignore a Range request.
function videoStream(assets, origin, file, start, end) {
  const { chunkSize } = manifest
  const { readable, writable } = new FixedLengthStream(end - start + 1)
  async function copy() {
    for (let part = Math.floor(start / chunkSize); part * chunkSize <= end; part++) {
      const url = origin + '/game-video/parts/' + file.hash + '-' + part + '.bin'
      let pos = part * chunkSize
      const limit = Math.min(pos + chunkSize, end + 1)
      const size = Math.min(chunkSize, file.size - pos)
      const span = Math.max(0, start - pos) + '-' + (limit - pos - 1)
      const whole = pos >= start && limit - pos === size
      const result = await assets.fetch(new Request(url, whole ? {} : { headers: { Range: 'bytes=' + span } }))
      const exact = result.status === 206 && result.headers.get('Content-Range') === 'bytes ' + span + '/' + size
      if ((!exact && result.status !== 200) || !result.body || result.headers.get('Content-Type')?.startsWith('text/html')) {
        throw new Error('Missing trailer part ' + part)
      }
      // Hand intact parts off to the native stream pump to keep Worker CPU low.
      if (whole || exact) {
        await result.body.pipeTo(writable, { preventClose: true })
        continue
      }
      const writer = writable.getWriter()
      // If the binding ignored Range, read in bounded batches on the native side.
      const reader = result.body.getReader({ mode: 'byob' })
      try {
        while (pos < limit) {
          const length = Math.min(512 * 1024, limit - pos)
          const { value, done } = await reader.readAtLeast(length, new Uint8Array(length))
          if (done) throw new Error('Truncated trailer part ' + part)
          const from = Math.max(0, start - pos)
          if (from < value.byteLength) await writer.write(value.subarray(from, limit - pos))
          pos += value.byteLength
        }
      } finally {
        writer.releaseLock()
        await reader.cancel().catch(() => {})
      }
    }
    await writable.close()
  }
  void copy().catch(error => writable.abort(error).catch(() => {}))
  return readable
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const file = manifest.videos[url.pathname]
    if (!file) return env.ASSETS.fetch(request)
    if (!['HEAD', 'GET'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }
    const { size } = file
    const etag = '"' + file.hash + '"'
    const headers = new Headers({
      'Content-Type': 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'public, max-age=0, must-revalidate, no-transform',
      ETag: etag,
    })
    const tags = request.headers.get('If-None-Match')?.split(',').map(t => t.trim().replace(/^W\//, ''))
    if (tags?.includes('*') || tags?.includes(etag)) return new Response(null, { status: 304, headers })
    const validator = request.headers.get('If-Range')
    const range = request.headers.get('Range')
    const span = request.method === 'GET' && range && (!validator || validator === etag) && interval(range, size)
    const { start, end } = span || { start: 0, end: size - 1 }
    if (start > end) {
      headers.set('Content-Range', 'bytes */' + size)
      return new Response(null, { status: 416, headers })
    }
    if (span) headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
    headers.set('Content-Length', String(end - start + 1))
    const body = request.method === 'HEAD' ? null : videoStream(env.ASSETS, url.origin, file, start, end)
    return new Response(body, { status: span ? 206 : 200, headers })
  },
}
