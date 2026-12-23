import { handleContactSubmission } from '../server/contactHandler.js'

const MAX_BODY_BYTES = 64 * 1024 // 64 KB

function readBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body)
  }
  if (typeof req.body === 'string') {
    try {
      return Promise.resolve(JSON.parse(req.body))
    } catch {
      return Promise.resolve(null)
    }
  }
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        req.destroy()
        reject(new Error('Payload too large'))
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        resolve(null)
      }
    })
    req.on('error', reject)
  })
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for']
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

function isSameOrigin(req) {
  const origin = req.headers.origin
  if (!origin) return true
  try {
    const originHost = new URL(origin).host
    const host = req.headers['x-forwarded-host'] || req.headers.host
    if (!host) return true
    return originHost === String(host).split(',')[0].trim()
  } catch {
    return false
  }
}

export default async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'no-store')

  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    res.setHeader('Allow', 'POST')
    res.status(405).json({ error: 'Method not allowed.' })
    return
  }

  if (!isSameOrigin(req)) {
    res.status(403).json({ error: 'Cross-origin request denied.' })
    return
  }

  let body
  try {
    body = await readBody(req)
  } catch {
    res.status(413).json({ error: 'Request payload is too large.' })
    return
  }

  if (body === null) {
    res.status(400).json({ error: 'Invalid JSON payload.' })
    return
  }

  const result = await handleContactSubmission(body, {
    clientIp: getClientIp(req),
    origin: String(req.headers.origin || ''),
  })

  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v)
    }
  }
  res.status(result.status).json(result.body)
}
