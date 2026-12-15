import assert from 'node:assert/strict'
import { apply } from '../index.js'

const STATE = '/persona-workbench/state'
const SAVE = '/persona-workbench/personas/save'
const DELETE = '/persona-workbench/personas/delete'
const SELECT = '/persona-workbench/sessions/select'

async function createRuntime(storageValue) {
  const routes = new Map()
  const contexts = []
  let stored = storageValue
  const ctx = {
    effect(fn) {
      const disposer = fn()
      return disposer
    },
    async storageDomain() {},
    systemPrompt: {},
    webServer: {},
  }
  ctx.storageDomain = {
    async open(spec) {
      assert.equal(spec.name, 'persona_workbench')
      const table = {
        get(key) { return stored },
        async put(key, value) { stored = value },
      }
      return {
        table(name) { assert.equal(name, 'state'); return table },
        async close() {},
      }
    },
  }
  ctx.systemPrompt = {
    context(definition) {
      contexts.push(definition)
      return () => {}
    },
  }
  ctx.webServer = {
    register(route) {
      assert.ok(!routes.has(route.path), `duplicate route ${route.path}`)
      routes.set(route.path, route)
      return () => {}
    },
  }
  await apply(ctx)
  return {
    routes,
    contexts,
    get stored() { return stored },
  }
}

function request(route, method, body, options = {}) {
  const headers = {}
  if (body !== undefined) headers['content-type'] = options.contentType ?? 'application/json'
  const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
  const req = {
    method,
    headers,
    async *[Symbol.asyncIterator]() { yield* chunks },
    resume() {},
  }
  let responseBody
  const res = {
    statusCode: 0,
    setHeader() {},
    end(data) {
      responseBody = data === undefined ? null : JSON.parse(data.toString())
    },
  }
  return Promise.resolve(route.handler(req, res, { principal: { kind: 'owner' } }))
    .then(() => ({ status: res.statusCode, body: responseBody }))
}

function requestAs(route, method, body, peer) {
  const req = { method, headers: {}, async *[Symbol.asyncIterator]() {} }
  let status = 0
  let responseBody
  const res = {
    statusCode: 0,
    setHeader() {},
    end(data) {
      status = res.statusCode
      responseBody = data === undefined ? null : JSON.parse(data.toString())
    },
  }
  return Promise.resolve(route.handler(req, res, peer))
    .then(() => ({ status, body: responseBody }))
}

const rt = await createRuntime(undefined)
const stateRoute = rt.routes.get(STATE)
const saveRoute = rt.routes.get(SAVE)
const deleteRoute = rt.routes.get(DELETE)
const selectRoute = rt.routes.get(SELECT)
assert.ok(stateRoute && saveRoute && deleteRoute && selectRoute)
assert.equal(rt.contexts.length, 1)
const context = rt.contexts[0]
assert.equal(context.name, 'persona-workbench:persona')
assert.equal(context.required, true)
assert.equal(context.interpolate, false)
const textFor = sessionId => context.text({ session: { id: sessionId } })
assert.equal(textFor('s1'), '')

let result = await request(stateRoute, 'GET')
assert.equal(result.status, 200)
assert.deepEqual(result.body, { personas: [], selections: {} })

result = await request(saveRoute, 'POST', { name: ' ', userAddress: 'you', identity: 'reviewer', prompt: 'x' })
assert.equal(result.status, 400)
assert.equal(result.body.code, 'name-required')

result = await request(saveRoute, 'POST', { name: 'NoAddress', identity: 'reviewer', prompt: 'x' })
assert.equal(result.status, 400)
assert.equal(result.body.code, 'user-address-required')

result = await request(saveRoute, 'POST', { name: 'NoIdentity', userAddress: 'you', prompt: 'x' })
assert.equal(result.status, 400)
assert.equal(result.body.code, 'identity-required')

result = await request(saveRoute, 'POST', { name: 'LongAddress', userAddress: 'x'.repeat(81), identity: 'reviewer', prompt: 'x' })
assert.equal(result.status, 400)
assert.equal(result.body.code, 'user-address-too-long')

result = await request(saveRoute, 'POST', { name: 'LongIdentity', userAddress: 'you', identity: 'x'.repeat(241), prompt: 'x' })
assert.equal(result.status, 400)
assert.equal(result.body.code, 'identity-too-long')

result = await request(saveRoute, 'POST', { name: 'Reviewer', userAddress: 'colleague', identity: 'code reviewer', description: 'Finds risks', prompt: 'You review code calmly.' })
assert.equal(result.status, 200)
assert.equal(result.body.personas.length, 1)
const reviewer = result.body.personas[0]
assert.equal(reviewer.name, 'Reviewer')
assert.equal(reviewer.userAddress, 'colleague')
assert.equal(reviewer.identity, 'code reviewer')
assert.equal(reviewer.revision, 1)
assert.equal(result.body.savedPersonaId, reviewer.id)
assert.ok(reviewer.id.length > 0)

result = await request(saveRoute, 'POST', { name: 'reviewer', userAddress: 'colleague', identity: 'duplicate reviewer', prompt: 'Duplicate name' })
assert.equal(result.status, 409)
assert.equal(result.body.code, 'name-taken')

result = await request(selectRoute, 'POST', { sessionId: 's1', personaId: reviewer.id })
assert.equal(result.status, 200)
assert.deepEqual(result.body.selections, { s1: reviewer.id })
assert.equal(textFor('s1').includes('You review code calmly.'), true)
assert.equal(textFor('s1').includes('Persona identity: code reviewer'), true)
assert.equal(textFor('s1').includes('Address the user as: colleague'), true)
assert.equal(textFor('s2'), '')
assert.equal(textFor('s1'), context.text({ session: { id: 's1' } }))

// Update in place: the same session selection now reads the new prompt and metadata.
result = await request(saveRoute, 'POST', { id: reviewer.id, name: 'Reviewer', userAddress: 'boss', identity: 'senior code reviewer', description: 'Finds risks', prompt: 'You review code with fresh eyes.' })
assert.equal(result.status, 200)
assert.equal(result.body.selections.s1, reviewer.id)
assert.equal(result.body.personas.find(p => p.id === reviewer.id).revision, 2)
assert.equal(result.body.savedPersonaId, reviewer.id)
assert.equal(textFor('s1').includes('You review code with fresh eyes.'), true)
assert.equal(textFor('s1').includes('You review code calmly.'), false)
assert.equal(textFor('s1').includes('Persona identity: senior code reviewer'), true)
assert.equal(textFor('s1').includes('Address the user as: boss'), true)

// A stale editor revision is refused instead of silently overwriting the update.
result = await request(saveRoute, 'POST', { id: reviewer.id, expectedRevision: 1, name: 'Reviewer', userAddress: 'boss', identity: 'senior code reviewer', prompt: 'Stale write.' })
assert.equal(result.status, 409)
assert.equal(result.body.code, 'conflict')
assert.equal(textFor('s1').includes('fresh eyes'), true)

result = await request(saveRoute, 'POST', { id: reviewer.id, expectedRevision: 2, name: 'Reviewer', userAddress: 'boss', identity: 'senior code reviewer', description: 'Finds risks', prompt: 'You review code with fresh eyes.' })
assert.equal(result.status, 200)
assert.equal(result.body.personas.find(p => p.id === reviewer.id).revision, 3)

// One selection per session: a second selection replaces the first.
result = await request(saveRoute, 'POST', { name: 'Editor', userAddress: 'author', identity: 'prose editor', prompt: 'You edit prose.' })
const editor = result.body.personas.find(p => p.name === 'Editor')
assert.ok(editor)
assert.equal(result.body.savedPersonaId, editor.id)
result = await request(selectRoute, 'POST', { sessionId: 's1', personaId: editor.id })
assert.equal(result.body.selections.s1, editor.id)
assert.equal(Object.keys(result.body.selections).length, 1)
assert.equal(textFor('s1').includes('You edit prose.'), true)
assert.equal(textFor('s1').includes('fresh eyes'), false)

// Another session keeps its own independent selection.
result = await request(selectRoute, 'POST', { sessionId: 's2', personaId: reviewer.id })
assert.deepEqual(result.body.selections, { s1: editor.id, s2: reviewer.id })

// Deleting a persona clears every selection that pointed at it; other selections remain.
result = await request(deleteRoute, 'POST', { id: reviewer.id })
assert.equal(result.status, 200)
assert.deepEqual(result.body.selections, { s1: editor.id })

// Reopen the same durable store: personas and selections survive.
const reopened = await createRuntime(rt.stored)
const reopenedState = await request(reopened.routes.get(STATE), 'GET')
assert.equal(reopenedState.body.personas.length, 1)
assert.equal(reopenedState.body.personas[0].name, 'Editor')
assert.equal(reopenedState.body.personas[0].userAddress, 'author')
assert.equal(reopenedState.body.personas[0].identity, 'prose editor')
assert.deepEqual(reopenedState.body.selections, { s1: editor.id })

// Serialized writes: two concurrent creates both land.
const concurrent = await Promise.all([
  request(saveRoute, 'POST', { name: 'Analyst', userAddress: 'client', identity: 'data analyst', prompt: 'Analyze data.' }),
  request(saveRoute, 'POST', { name: 'Architect', userAddress: 'client', identity: 'systems architect', prompt: 'Design systems.' }),
])
assert.deepEqual(concurrent.map(item => item.status), [200, 200])
result = await request(stateRoute, 'GET')
assert.deepEqual(result.body.personas.map(p => p.name).sort(), ['Analyst', 'Architect', 'Editor'])

// Validation and access control.
result = await request(saveRoute, 'POST', { name: 'Too long', userAddress: 'you', identity: 'reviewer', prompt: 'x' }, { contentType: 'text/plain' })
assert.equal(result.status, 415)
result = await request(selectRoute, 'POST', { sessionId: 's1', personaId: 'missing' })
assert.equal(result.status, 404)
assert.equal(result.body.code, 'persona-not-found')
result = await requestAs(stateRoute, 'GET', undefined, { principal: { kind: 'guest' } })
assert.equal(result.status, 403)

// Legacy records without the new fields still load and inject their prompt;
// a later save must provide the required address and identity.
const legacy = await createRuntime({
  personas: [
    { id: 'legacy-1', name: 'Legacy', description: 'Old persona', prompt: 'Legacy instructions.' },
  ],
  selections: { s9: 'legacy-1' },
})
const legacyState = await request(legacy.routes.get(STATE), 'GET')
assert.equal(legacyState.status, 200)
assert.equal(legacyState.body.personas[0].userAddress, '')
assert.equal(legacyState.body.personas[0].identity, '')
assert.equal(legacy.contexts[0].text({ session: { id: 's9' } }).includes('Legacy instructions.'), true)
assert.equal(legacy.contexts[0].text({ session: { id: 's9' } }).includes('Persona identity:'), false)
result = await request(legacy.routes.get(SAVE), 'POST', {
  id: 'legacy-1',
  expectedRevision: 1,
  name: 'Legacy',
  prompt: 'Legacy instructions.',
})
assert.equal(result.status, 400)
assert.equal(result.body.code, 'user-address-required')
result = await request(legacy.routes.get(SAVE), 'POST', {
  id: 'legacy-1',
  expectedRevision: 1,
  name: 'Legacy',
  userAddress: 'you',
  identity: 'legacy helper',
  prompt: 'Legacy instructions.',
})
assert.equal(result.status, 200)
assert.equal(legacy.contexts[0].text({ session: { id: 's9' } }).includes('Persona identity: legacy helper'), true)
assert.equal(legacy.contexts[0].text({ session: { id: 's9' } }).includes('Address the user as: you'), true)

console.log('host tests passed')
