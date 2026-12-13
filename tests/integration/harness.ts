import { once } from 'node:events'
import { createHash } from 'node:crypto'
import type { TestContext } from 'node:test'
import { server } from '../../src/api/server.ts'
export async function fixture(t: TestContext, accept?: () => boolean) {
  let time = 1000000
  const app = server(accept, () => time)
  app.listen(0, '127.0.0.1')
  await once(app, 'listening')
  t.after(() => {
    app.close()
    app.closeAllConnections()
  })
  const addr = app.address()
  if (typeof addr !== 'object' || !addr) throw Error()
  const origin = 'http://127.0.0.1:' + addr.port
  const post = (body: unknown = {}, path = 'challenge', headers: Record<string, string> = {}) =>
    fetch(origin + '/api/' + path, {
      redirect: 'error',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', origin, ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  async function example() {
    const { token } = await (await post()).json()
    for (let counter = 0; counter < 65536; counter++) {
      if (
        createHash('sha256')
          .update(token + ':' + counter)
          .digest('hex')
          .match(/^00[0-3]/)
      )
        return { counter, space: 'Garage', token }
    }
    throw Error('Challenge not solved')
  }
  return { origin, post, example, advance: (ms: number) => (time += ms) }
}
