import { MAX_BODY_BYTES } from './constants.js'
import { ApiError } from './errors.js'
import { isRecord } from './util.js'

function sendJson(res, status, payload) {
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('cache-control', 'no-store')
  res.end(JSON.stringify(payload))
}

function sendMethodNotAllowed(res, allow) {
  res.statusCode = 405
  res.setHeader('allow', allow)
  res.end()
}

/** Collect a bounded request body as UTF-8 text; null when the ceiling is exceeded. */
async function readBoundedBody(req, limit = MAX_BODY_BYTES) {
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += bytes.byteLength
    if (size > limit) {
      req.resume()
      return null
    }
    chunks.push(bytes)
  }
  return Buffer.concat(chunks, size).toString('utf8')
}

function parseJsonBody(text) {
  let value
  try {
    value = JSON.parse(text)
  } catch {
    throw new ApiError(400, 'invalid-request', 'Request body must be valid JSON.')
  }
  if (!isRecord(value)) throw new ApiError(400, 'invalid-request', 'Request body must be a JSON object.')
  return value
}

  function isOwner(peer) {
    return peer?.principal?.kind === 'owner'
  }

export { sendJson, sendMethodNotAllowed, readBoundedBody, parseJsonBody, isOwner }
