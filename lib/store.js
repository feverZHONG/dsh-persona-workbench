import { randomUUID } from 'node:crypto'
import { ApiError } from './errors.js'
import { normalizeState } from './domain.js'
import { DOMAIN_NAME, STATE_KEY } from './constants.js'

export async function openPersonaStore(ctx) {
  const stateSchema = {
    parse(raw) {
      return normalizeState(raw)
    },
    safeParse(raw) {
      return { success: true, data: normalizeState(raw) }
    },
  }

  const domain = await ctx.storageDomain.open({
    name: DOMAIN_NAME,
    version: 1,
    layout: 'single',
    tables: { state: { valueSchema: stateSchema } },
  })
  ctx.effect(() => () => domain.close(), 'persona-workbench: close storage domain')

  const stateTable = domain.table('state')
  let state = normalizeState(stateTable.get(STATE_KEY))
  let personasById = new Map(state.personas.map(persona => [persona.id, persona]))

  /** Replace the in-memory snapshot only after the storage write has landed. */
  function publish(next) {
    state = next
    personasById = new Map(next.personas.map(persona => [persona.id, persona]))
  }

  /** Serialize mutations so concurrent requests cannot overwrite each other's changes. */
  let writeChain = Promise.resolve()
  function mutate(change) {
    const job = writeChain.then(async () => {
      const before = state
      const next = change(before)
      if (next === before) return before
      await stateTable.put(STATE_KEY, next)
      publish(next)
      return next
    })
    writeChain = job.then(() => undefined, () => undefined)
    return job
  }

  function snapshot() {
    return { personas: state.personas, selections: state.selections }
  }

  function savePersona(input) {
    const now = new Date().toISOString()
    let savedId
    const done = mutate((current) => {
      const collision = current.personas.find(persona =>
        persona.id !== input.id && persona.name.toLowerCase() === input.name.toLowerCase())
      if (collision !== undefined) {
        throw new ApiError(409, 'name-taken', 'A persona with this name already exists.')
      }
      if (input.id === undefined) {
        const persona = {
          id: randomUUID(),
          name: input.name,
          userAddress: input.userAddress,
          selfAddress: input.selfAddress,
          deviceAddress: input.deviceAddress,
          identity: input.identity,
          description: input.description,
          relationship: input.relationship,
          characterType: input.characterType,
          birthday: input.birthday,
          zodiac: input.zodiac,
          mbti: input.mbti,
          background: input.background,
          speechStyle: input.speechStyle,
          emotionFeedback: input.emotionFeedback,
          relationships: input.relationships,
          voice: input.voice,
          blockEmoji: input.blockEmoji,
          blockTime: input.blockTime,
          avatar: input.avatar,
          gender: input.gender,
          greeting: input.greeting,
          dialogues: input.dialogues,
          prompt: input.prompt,
          tags: input.tags,
          favorite: input.favorite,
          revision: 1,
          createdAt: now,
          updatedAt: now,
        }
        savedId = persona.id
        return { personas: [...current.personas, persona], selections: current.selections }
      }
      const existing = current.personas.find(persona => persona.id === input.id)
      if (existing === undefined) {
        throw new ApiError(404, 'persona-not-found', 'Persona not found.')
      }
      if (input.expectedRevision !== undefined && input.expectedRevision !== existing.revision) {
        throw new ApiError(409, 'conflict', 'Persona was updated elsewhere; reload it before saving.')
      }
      const updated = {
        ...existing,
        name: input.name,
        userAddress: input.userAddress,
        selfAddress: input.selfAddress,
        deviceAddress: input.deviceAddress,
        identity: input.identity,
        description: input.description,
        relationship: input.relationship,
        characterType: input.characterType,
        birthday: input.birthday,
        zodiac: input.zodiac,
        mbti: input.mbti,
        background: input.background,
        speechStyle: input.speechStyle,
        emotionFeedback: input.emotionFeedback,
        relationships: input.relationships,
        voice: input.voice,
        blockEmoji: input.blockEmoji,
        blockTime: input.blockTime,
        avatar: input.avatar,
        gender: input.gender,
        greeting: input.greeting,
        dialogues: input.dialogues,
        prompt: input.prompt,
        tags: input.tags,
        favorite: input.favorite,
        revision: existing.revision + 1,
        updatedAt: now,
      }
      savedId = updated.id
      return {
        personas: current.personas.map(persona => persona.id === input.id ? updated : persona),
        selections: current.selections,
      }
    })
    return done.then(() => savedId)
  }

  function importPersonas(inputs) {
    const now = new Date().toISOString()
    let result
    const done = mutate((current) => {
      const taken = new Set(current.personas.map(persona => persona.name.toLowerCase()))
      const imported = []
      const skippedNames = []
      for (const input of inputs) {
        const key = input.name.toLowerCase()
        if (taken.has(key)) {
          skippedNames.push(input.name)
          continue
        }
        taken.add(key)
        imported.push({
          id: randomUUID(),
          name: input.name,
          userAddress: input.userAddress,
          selfAddress: input.selfAddress,
          deviceAddress: input.deviceAddress,
          identity: input.identity,
          description: input.description,
          relationship: input.relationship,
          characterType: input.characterType,
          birthday: input.birthday,
          zodiac: input.zodiac,
          mbti: input.mbti,
          background: input.background,
          speechStyle: input.speechStyle,
          emotionFeedback: input.emotionFeedback,
          relationships: input.relationships,
          voice: input.voice,
          blockEmoji: input.blockEmoji,
          blockTime: input.blockTime,
          avatar: input.avatar,
          gender: input.gender,
          greeting: input.greeting,
          dialogues: input.dialogues,
          prompt: input.prompt,
          tags: input.tags,
          favorite: input.favorite,
          revision: 1,
          createdAt: now,
          updatedAt: now,
        })
      }
      result = { importedCount: imported.length, skippedNames }
      if (imported.length === 0) return current
      return { personas: [...current.personas, ...imported], selections: current.selections }
    })
    return done.then(() => result)
  }

  function deletePersona(id) {
    return mutate((current) => {
      if (!current.personas.some(persona => persona.id === id)) {
        throw new ApiError(404, 'persona-not-found', 'Persona not found.')
      }
      const personas = current.personas.filter(persona => persona.id !== id)
      const selections = {}
      for (const [sessionId, personaId] of Object.entries(current.selections)) {
        if (personaId !== id) selections[sessionId] = personaId
      }
      return { personas, selections }
    })
  }

  function selectPersona(sessionId, personaId) {
    return mutate((current) => {
      if (personaId === null) {
        if (current.selections[sessionId] === undefined) return current
        const selections = { ...current.selections }
        delete selections[sessionId]
        return { personas: current.personas, selections }
      }
      if (!current.personas.some(persona => persona.id === personaId)) {
        throw new ApiError(404, 'persona-not-found', 'Persona not found.')
      }
      if (current.selections[sessionId] === personaId) return current
      return {
        personas: current.personas,
        selections: { ...current.selections, [sessionId]: personaId },
      }
    })
  }

  function resolveSessionPersona(sessionId) {
    const personaId = state.selections[sessionId]
    if (personaId === undefined) return undefined
    return personasById.get(personaId)
  }

  return { snapshot, savePersona, importPersonas, deletePersona, selectPersona, resolveSessionPersona }
}
