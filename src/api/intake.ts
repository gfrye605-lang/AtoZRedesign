import { simulationAllowed } from './policy.ts'
import { createHash, randomBytes } from 'node:crypto'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { z } from 'zod'
import demo from '../../content/demo.json' with { type: 'json' }

export const requestSchema = z.strictObject({
  token: z
    .string()
    .regex(/^[a-f0-9]{64}$/)
    .length(64),
  counter: z.int().min(0).max(65535),
  space: z.enum(demo.spaces),
})
export function validProof(token: string, counter: number) {
  const bytes = createHash('sha256')
    .update(token + ':' + counter)
    .digest()
  return bytes[0] === 0 && bytes[1] < 64
}
function respond(
  res: ServerResponse,
  status: number,
  body: object = { error: 'Request not accepted' },
) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  res.end(JSON.stringify(body))
}
async function read(req: IncomingMessage) {
  let size = 0
  const buffers: Buffer[] = []
  for await (const part of req) {
    size += part.length
    if (size > 1024) return
    buffers.push(part)
  }
  return Buffer.concat(buffers)
}
export function createIntake(accept: () => boolean = () => true, now: () => number = Date.now) {
  // Only short-lived keys. No contact data or input bodies are stored.
  const expiry = new Map<string, number>()
  const attempts = new Map<string, number[]>()
  const sweep = (time: number) => {
    for (const [key, until] of expiry) if (until <= time) expiry.delete(key)
    for (const [ip, times] of attempts) if (times.at(-1)! + 60000 <= time) attempts.delete(ip)
  }
  const timer = setInterval(() => sweep(now()), 10000)
  timer.unref()
  async function handle(req: IncomingMessage, res: ServerResponse) {
    const origin = 'http://127.0.0.1:' + req.socket.localPort
    if (!simulationAllowed(process.env, req.socket.remoteAddress)) return respond(res, 403)
    if (req.method !== 'POST') return respond(res, 405)
    if (
      req.headers.origin !== origin ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')
    )
      return respond(res, 403)
    const ip = req.socket.remoteAddress!
    const time = now()
    sweep(time)
    const times = (attempts.get(ip) || []).filter((t) => time - t < 60000)
    if (times.length >= 20 || expiry.size >= 1024 || attempts.size >= 1024) return respond(res, 429)
    attempts.set(ip, [...times, time])
    if (req.headers['content-type'] !== 'application/json' || req.headers['content-encoding'])
      return respond(res, 415)
    if (Number(req.headers['content-length']) > 1024) return respond(res, 413)
    const bytes = await read(req)
    if (!bytes) return respond(res, 413)
    let body: unknown
    try {
      body = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
    } catch {
      return respond(res, 400)
    }
    if (req.url === '/api/challenge') {
      if (!z.strictObject({}).safeParse(body).success) return respond(res, 400)
      const token = randomBytes(32).toString('hex')
      expiry.set(ip + ':' + token, now() + 120000)
      return respond(res, 200, { token })
    }
    const parsed = requestSchema.safeParse(body)
    if (!parsed.success) return respond(res, 400)
    const { token, counter, space } = parsed.data
    const key = ip + ':' + token
    const until = expiry.get(key)
    expiry.delete(key)
    if (!until || until <= now() || !validProof(token, counter)) return respond(res, 403)
    const duplicate = ip + ':' + space
    if ((expiry.get(duplicate) || 0) > now()) return respond(res, 409)
    if (!accept()) return respond(res, 503)
    expiry.set(duplicate, now() + 120000)
    return respond(res, 202, { accepted: true, mode: 'demo' })
  }
  return { handle, close: () => clearInterval(timer) }
}
