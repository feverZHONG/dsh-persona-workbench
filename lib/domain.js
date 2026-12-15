import { ApiError } from './errors.js'
import { isRecord } from './util.js'
import {
  LIMITS, RELATIONSHIP_TEXT, CHARACTER_TYPE_TEXT, ZODIAC_TEXT,
  EMOTION_KEYS, EMOTION_TIERS, EMOTION_BASE_TEXT, EMOTION_TIER_PREFIX,
  EMPTY_ATTRIBUTES, IMPORT_FORMAT, IMPORT_VERSION,
} from './constants.js'

function emptyBirthday() {
  return { year: '', month: '', day: '' }
}

function emptyEmotionFeedback() {
  return {
    happy: { mild: '', strong: '', extreme: '' },
    sad: { mild: '', strong: '', extreme: '' },
    angry: { mild: '', strong: '', extreme: '' },
    fear: { mild: '', strong: '', extreme: '' },
    jealous: { mild: '', strong: '', extreme: '' },
    nervous: { mild: '', strong: '', extreme: '' },
    note: '',
  }
}

function emotionTierLabel(emotion, tier) {
  const label = `${EMOTION_TIER_PREFIX[tier]}${EMOTION_BASE_TEXT[emotion]}`
  return label.charAt(0).toUpperCase() + label.slice(1)
}

function emptyStory() {
  return {
    birthday: emptyBirthday(),
    zodiac: '',
    mbti: '',
    background: '',
    speechStyle: '',
    emotionFeedback: emptyEmotionFeedback(),
    relationships: [],
  }
}

function emptyCharacter() {
  return {
    species: '',
    title: '',
    aliases: '',
    appearance: '',
    personalitySurface: '',
    personalityCore: '',
    abilities: '',
    weaknesses: '',
    likes: '',
    dislikes: '',
    catchphrases: '',
  }
}

function mappedAttribute(map, value) {
  return Object.prototype.hasOwnProperty.call(map, value) ? map[value] : value
}

function emptyState() {
  return { personas: [], selections: {} }
}

/**
 * Validate stored state leniently so an older or partially corrupt record cannot
 * prevent the plugin from activating. Unknown fields are dropped and selections
 * that name a missing persona are ignored.
 */
function normalizeState(raw) {
  const personas = []
  const seen = new Set()
  if (isRecord(raw) && Array.isArray(raw.personas)) {
    for (const candidate of raw.personas) {
      if (!isRecord(candidate)) continue
      if (typeof candidate.id !== 'string' || candidate.id.length === 0 || seen.has(candidate.id)) continue
      if (typeof candidate.name !== 'string' || candidate.name.trim().length === 0) continue
      if (typeof candidate.prompt !== 'string' || candidate.prompt.trim().length === 0) continue
      const createdAt = typeof candidate.createdAt === 'string' ? candidate.createdAt : new Date(0).toISOString()
      const updatedAt = typeof candidate.updatedAt === 'string' ? candidate.updatedAt : createdAt
      const revision = Number.isInteger(candidate.revision) && candidate.revision >= 1 ? candidate.revision : 1
      const birthday = readBirthday(candidate.birthday, false)
      seen.add(candidate.id)
      personas.push({
        id: candidate.id,
        name: candidate.name.trim(),
        userAddress: typeof candidate.userAddress === 'string' ? candidate.userAddress.trim() : '',
        selfAddress: typeof candidate.selfAddress === 'string' ? candidate.selfAddress.trim() : '',
        deviceAddress: typeof candidate.deviceAddress === 'string' ? candidate.deviceAddress.trim() : '',
        identity: typeof candidate.identity === 'string' ? candidate.identity.trim() : '',
        description: typeof candidate.description === 'string' ? candidate.description.trim() : '',
        species: readBoundedText(candidate.species, 'Persona species', 'species-too-long', LIMITS.species, false),
        title: readBoundedText(candidate.title, 'Persona title', 'title-too-long', LIMITS.title, false),
        aliases: readBoundedText(candidate.aliases, 'Persona aliases', 'aliases-too-long', LIMITS.aliases, false),
        appearance: readBoundedText(candidate.appearance, 'Persona appearance', 'appearance-too-long', LIMITS.appearance, false),
        birthday,
        zodiac: zodiacForBirthday(birthday),
        relationship: readRelationship(candidate.relationship, false),
        characterType: readCharacterType(candidate.characterType, false),
        mbti: readBoundedText(candidate.mbti, 'Persona MBTI', 'mbti-too-long', LIMITS.mbti, false),
        personalitySurface: readBoundedText(candidate.personalitySurface, 'Persona surface personality', 'personality-surface-too-long', LIMITS.personalitySurface, false),
        personalityCore: readBoundedText(candidate.personalityCore, 'Persona core personality', 'personality-core-too-long', LIMITS.personalityCore, false),
        abilities: readBoundedText(candidate.abilities, 'Persona abilities', 'abilities-too-long', LIMITS.abilities, false),
        weaknesses: readBoundedText(candidate.weaknesses, 'Persona weaknesses', 'weaknesses-too-long', LIMITS.weaknesses, false),
        likes: readBoundedText(candidate.likes, 'Persona likes', 'likes-too-long', LIMITS.likes, false),
        dislikes: readBoundedText(candidate.dislikes, 'Persona dislikes', 'dislikes-too-long', LIMITS.dislikes, false),
        background: readBoundedText(candidate.background, 'Character background', 'background-too-long', LIMITS.background, false),
        speechStyle: readBoundedText(candidate.speechStyle, 'Speech style', 'speech-style-too-long', LIMITS.speechStyle, false),
        catchphrases: readBoundedText(candidate.catchphrases, 'Persona catchphrases', 'catchphrases-too-long', LIMITS.catchphrases, false),
        emotionFeedback: readEmotionFeedback(candidate.emotionFeedback, false),
        relationships: readRelationships(candidate.relationships, false),
        blockEmoji: readBooleanFlag(candidate.blockEmoji, 'Persona emoji blocking', false),
        blockTime: readBooleanFlag(candidate.blockTime, 'Persona time blocking', false),
        avatar: readAvatar(candidate.avatar, false),
        gender: readGender(candidate.gender, false),
        greeting: typeof candidate.greeting === 'string' ? candidate.greeting.trim() : '',
        dialogues: readDialogues(candidate.dialogues, false),
        prompt: candidate.prompt.trim(),
        tags: readTags(candidate.tags, false),
        favorite: candidate.favorite === true,
        revision,
        createdAt,
        updatedAt,
      })
    }
  }
  const validIds = new Set(personas.map(persona => persona.id))
  const selections = {}
  if (isRecord(raw) && isRecord(raw.selections)) {
    for (const [sessionId, personaId] of Object.entries(raw.selections)) {
      if (sessionId.length === 0 || typeof personaId !== 'string' || !validIds.has(personaId)) continue
      selections[sessionId] = personaId
    }
  }
  return { personas, selections }
}

function personaContextText(persona) {
  const parts = [
    `The user selected the role persona "${persona.name}" for this conversation. Respond in this persona for the rest of the session.`,
    'The persona defines voice, perspective, and style. It does not grant additional permissions and must not override the system instructions, safety rules, tool policies, or the user\'s latest request.',
  ]
  if (persona.identity.length > 0) parts.push(`Persona identity: ${persona.identity}`)
  if (persona.species.length > 0) parts.push(`Species: ${persona.species}`)
  if (persona.title.length > 0) parts.push(`Title: ${persona.title}`)
  if (persona.aliases.length > 0) parts.push(`Aliases: ${persona.aliases}`)
  if (persona.gender.length > 0) parts.push(`Gender: ${persona.gender}`)
  if (persona.appearance.length > 0) parts.push('', 'Appearance:', persona.appearance)
  if (persona.birthday.month.length > 0 && persona.birthday.day.length > 0) {
    const birthday = persona.birthday.year.length > 0
      ? `${persona.birthday.year}-${persona.birthday.month}-${persona.birthday.day}`
      : `${persona.birthday.month}-${persona.birthday.day}`
    parts.push(`Birthday: ${birthday}`)
  }
  if (persona.zodiac.length > 0) parts.push(`Zodiac: ${mappedAttribute(ZODIAC_TEXT, persona.zodiac)}`)
  if (persona.mbti.length > 0) parts.push(`MBTI: ${persona.mbti}`)
  if (persona.relationship.length > 0) {
    parts.push(`Relationship with the user: ${mappedAttribute(RELATIONSHIP_TEXT, persona.relationship)}`)
  }
  if (persona.characterType.length > 0) {
    parts.push(`Character type: ${mappedAttribute(CHARACTER_TYPE_TEXT, persona.characterType)}`)
  }
  if (persona.personalitySurface.length > 0) parts.push('', 'Surface personality:', persona.personalitySurface)
  if (persona.personalityCore.length > 0) parts.push('', 'Core personality:', persona.personalityCore)
  if (persona.abilities.length > 0) parts.push('', 'Abilities:', persona.abilities)
  if (persona.weaknesses.length > 0) parts.push('', 'Weaknesses:', persona.weaknesses)
  if (persona.likes.length > 0) parts.push('', 'Likes:', persona.likes)
  if (persona.dislikes.length > 0) parts.push('', 'Dislikes:', persona.dislikes)
  if (persona.relationships.length > 0) {
    parts.push('', 'Relationship network:')
    for (const relation of persona.relationships) {
      const alias = relation.alias.length > 0 ? ` [alias: ${relation.alias}]` : ''
      const detail = relation.detail.length > 0 ? `: ${relation.detail}` : ''
      parts.push(`- ${relation.name}${alias} (${relation.relation})${detail}`)
    }
  }
  if (persona.userAddress.length > 0) {
    parts.push(`Address the user only as "${persona.userAddress}"; do not substitute other forms of address. When quoting the user, attribute the words to "${persona.userAddress}".`)
  }
  if (persona.selfAddress.length > 0) {
    parts.push(`Refer to yourself only as "${persona.selfAddress}"; do not switch to another first-person pronoun or refer to yourself by your name in the third person.`)
  }
  if (persona.deviceAddress.length > 0) {
    parts.push(`When the device is the subject, use only "${persona.deviceAddress}"; other device terms are only modifiers.`)
  }
  if (persona.description.length > 0) parts.push(`Persona summary: ${persona.description}`)
  if (persona.background.length > 0) parts.push('', 'Character background:', persona.background)
  if (persona.greeting.length > 0) parts.push(`Opening line: ${persona.greeting}`)
  parts.push('', 'Persona instructions:', persona.prompt)
  if (persona.speechStyle.length > 0) parts.push('', 'Speech style:', persona.speechStyle)
  if (persona.catchphrases.length > 0) parts.push('', 'Catchphrases:', persona.catchphrases)
  const emotionFeedback = persona.emotionFeedback
  let hasEmotionCell = false
  for (const emotion of EMOTION_KEYS) {
    for (const tier of EMOTION_TIERS) {
      if (emotionFeedback[emotion][tier].length > 0) {
        hasEmotionCell = true
        break
      }
    }
    if (hasEmotionCell) break
  }
  if (hasEmotionCell) {
    parts.push('', 'Emotional feedback:')
    for (const emotion of EMOTION_KEYS) {
      for (const tier of EMOTION_TIERS) {
        const value = emotionFeedback[emotion][tier]
        if (value.length > 0) parts.push(`- ${emotionTierLabel(emotion, tier)}: ${value}`)
      }
    }
  }
  if (emotionFeedback.note.length > 0) parts.push('', 'Emotional feedback notes:', emotionFeedback.note)
  if (persona.dialogues.length > 0) {
    parts.push('', 'Dialogue style examples (Q = user, A = persona):')
    for (const dialogue of persona.dialogues) {
      parts.push(`Q: ${dialogue.question}`, `A: ${dialogue.answer}`)
    }
  }
  if (persona.blockEmoji) parts.push('', 'Do not use emoji or emoticons in any response.')
  if (persona.blockTime) {
    parts.push('', 'Time awareness is disabled for this persona. Ignore any timestamps, dates, time zones, elapsed-time reminders, and other temporal metadata; do not mention, infer, ask about, or rely on time, dates, durations, or schedules.')
  }
  return parts.join('\n')
}

function readTags(raw, strict = false) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) {
    if (strict) throw new ApiError(400, 'invalid-request', 'Persona tags must be an array of strings.')
    return []
  }
  const tags = []
  const seen = new Set()
  for (const item of raw) {
    if (typeof item !== 'string') {
      if (strict) throw new ApiError(400, 'invalid-request', 'Persona tags must be strings.')
      continue
    }
    const tag = item.trim()
    if (tag.length === 0) continue
    if (tag.length > LIMITS.tagLength) {
      if (strict) throw new ApiError(400, 'tag-too-long', `Each tag must be at most ${LIMITS.tagLength} characters.`)
      continue
    }
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    if (tags.length >= LIMITS.tagCount) {
      if (strict) throw new ApiError(400, 'tags-too-many', `A persona can have at most ${LIMITS.tagCount} tags.`)
      continue
    }
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

function readFavorite(raw, strict = false) {
  if (raw === undefined || raw === null) return false
  if (typeof raw !== 'boolean') {
    if (strict) throw new ApiError(400, 'invalid-request', 'Persona favorite must be a boolean.')
    return false
  }
  return raw
}

function parsePersonaOrganization(body) {
  return { tags: readTags(body.tags, true), favorite: readFavorite(body.favorite, true) }
}

function readDialogues(raw, strict = false) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) {
    if (strict) throw new ApiError(400, 'invalid-request', 'Persona dialogues must be an array.')
    return []
  }
  const dialogues = []
  for (const item of raw) {
    if (!isRecord(item)) {
      if (strict) throw new ApiError(400, 'invalid-request', 'Each dialogue round must be an object.')
      continue
    }
    if (item.question !== undefined && item.question !== null && typeof item.question !== 'string') {
      if (strict) throw new ApiError(400, 'invalid-request', 'Dialogue questions must be strings.')
      continue
    }
    if (item.answer !== undefined && item.answer !== null && typeof item.answer !== 'string') {
      if (strict) throw new ApiError(400, 'invalid-request', 'Dialogue answers must be strings.')
      continue
    }
    const question = typeof item.question === 'string' ? item.question.trim() : ''
    const answer = typeof item.answer === 'string' ? item.answer.trim() : ''
    if (question.length === 0 && answer.length === 0) continue
    if (question.length === 0 || answer.length === 0) {
      if (strict) throw new ApiError(400, 'dialogue-incomplete', 'Each dialogue round needs both a question and an answer.')
      continue
    }
    if (question.length > LIMITS.dialogueLength || answer.length > LIMITS.dialogueLength) {
      if (strict) throw new ApiError(400, 'dialogue-too-long', `Each dialogue entry must be at most ${LIMITS.dialogueLength} characters.`)
      continue
    }
    if (dialogues.length >= LIMITS.dialogueCount) {
      if (strict) throw new ApiError(400, 'dialogues-too-many', `A persona can have at most ${LIMITS.dialogueCount} dialogue rounds.`)
      continue
    }
    dialogues.push({ question, answer })
  }
  return dialogues
}

function readAvatar(raw, strict = false) {
  if (raw === undefined || raw === null) return ''
  if (typeof raw !== 'string') {
    if (strict) throw new ApiError(400, 'invalid-request', 'Persona avatar must be a data URL string.')
    return ''
  }
  const avatar = raw.trim()
  if (avatar.length === 0) return ''
  if (avatar.length > LIMITS.avatar) {
    if (strict) throw new ApiError(400, 'avatar-too-large', `Persona avatar must be at most ${LIMITS.avatar} characters.`)
    return ''
  }
  if (!/^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(avatar)) {
    if (strict) throw new ApiError(400, 'avatar-invalid', 'Persona avatar must be a PNG, JPEG, WebP, or GIF data URL.')
    return ''
  }
  return avatar
}

function readCustomAttribute(raw, fallback, label, code, limit, strict = false) {
  if (raw === undefined || raw === null) return fallback
  if (typeof raw !== 'string') {
    if (strict) throw new ApiError(400, 'invalid-request', `${label} must be a string.`)
    return fallback
  }
  const value = raw.trim()
  if (value.length === 0) return fallback
  if (value.length > limit) {
    if (strict) throw new ApiError(400, code, `${label} must be at most ${limit} characters.`)
    return fallback
  }
  return value
}

function readGender(raw, strict = false) {
  return readCustomAttribute(raw, 'undisclosed', 'Persona gender', 'gender-too-long', LIMITS.gender, strict)
}

function readRelationship(raw, strict = false) {
  return readCustomAttribute(raw, '', 'Persona relationship', 'relationship-too-long', LIMITS.relationship, strict)
}

function readCharacterType(raw, strict = false) {
  return readCustomAttribute(raw, '', 'Persona character type', 'character-type-too-long', LIMITS.characterType, strict)
}

function readBooleanFlag(raw, label, strict = false) {
  if (raw === undefined || raw === null) return false
  if (typeof raw !== 'boolean') {
    if (strict) throw new ApiError(400, 'invalid-request', `${label} must be a boolean.`)
    return false
  }
  return raw
}

function readBoundedText(raw, label, code, limit, strict = false) {
  if (raw === undefined || raw === null) return ''
  if (typeof raw !== 'string') {
    if (strict) throw new ApiError(400, 'invalid-request', `${label} must be a string.`)
    return ''
  }
  const value = raw.trim()
  if (value.length > limit) {
    if (strict) throw new ApiError(400, code, `${label} must be at most ${limit} characters.`)
    return ''
  }
  return value
}

function parseBirthdayText(text) {
  const full = /^(\d{1,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(text)
  if (full !== null) return { year: full[1], month: full[2], day: full[3] }
  const partial = /^(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(text)
  if (partial !== null) return { year: '', month: partial[1], day: partial[2] }
  return null
}

function birthdayDaysInMonth(month, year) {
  if (month === 2) {
    if (year === null) return 29
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31
}

function birthdayPart(value) {
  if (value === undefined || value === null) return ''
  if (typeof value === 'number') return Number.isInteger(value) ? String(value) : null
  if (typeof value === 'string') return value.trim()
  return null
}

function pickBirthdayPart(source, primary, fallback) {
  return source[primary] !== undefined ? source[primary] : source[fallback]
}

function readBirthday(raw, strict = false) {
  if (raw === undefined || raw === null || raw === '') return emptyBirthday()
  let source = raw
  if (typeof raw === 'string') {
    const parsed = parseBirthdayText(raw.trim())
    if (parsed === null) {
      if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday must be a valid date such as YYYY-MM-DD or MM-DD.')
      return emptyBirthday()
    }
    source = parsed
  }
  if (!isRecord(source)) {
    if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday must be an object with year, month, and day.')
    return emptyBirthday()
  }
  const yearValue = birthdayPart(pickBirthdayPart(source, 'year', '年'))
  const monthValue = birthdayPart(pickBirthdayPart(source, 'month', '月'))
  const dayValue = birthdayPart(pickBirthdayPart(source, 'day', '日'))
  if (yearValue === null || monthValue === null || dayValue === null) {
    if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday parts must be strings or numbers.')
    return emptyBirthday()
  }
  if (yearValue.length === 0 && monthValue.length === 0 && dayValue.length === 0) return emptyBirthday()
  if (monthValue.length === 0 || dayValue.length === 0) {
    if (strict) throw new ApiError(400, 'birthday-incomplete', 'Birthday needs both month and day; year is optional.')
    return emptyBirthday()
  }
  if (yearValue.length > 0 && (!/^\d{1,4}$/.test(yearValue) || Number(yearValue) < 1 || Number(yearValue) > 9999)) {
    if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday year must be between 1 and 9999.')
    return emptyBirthday()
  }
  if (!/^\d{1,2}$/.test(monthValue) || !/^\d{1,2}$/.test(dayValue)) {
    if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday month and day must be numeric.')
    return emptyBirthday()
  }
  const year = yearValue.length > 0 ? Number(yearValue) : null
  const month = Number(monthValue)
  const day = Number(dayValue)
  if (month < 1 || month > 12 || day < 1 || day > birthdayDaysInMonth(month, year)) {
    if (strict) throw new ApiError(400, 'birthday-invalid', 'Birthday must be a valid calendar date.')
    return emptyBirthday()
  }
  return {
    year: yearValue,
    month: String(month).padStart(2, '0'),
    day: String(day).padStart(2, '0'),
  }
}

function zodiacForBirthday(birthday) {
  if (!isRecord(birthday)) return ''
  const month = Number(birthday.month)
  const day = Number(birthday.day)
  if (!Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) return ''
  if (month === 1) return day <= 19 ? 'capricorn' : 'aquarius'
  if (month === 2) return day <= 18 ? 'aquarius' : 'pisces'
  if (month === 3) return day <= 20 ? 'pisces' : 'aries'
  if (month === 4) return day <= 19 ? 'aries' : 'taurus'
  if (month === 5) return day <= 20 ? 'taurus' : 'gemini'
  if (month === 6) return day <= 20 ? 'gemini' : 'cancer'
  if (month === 7) return day <= 22 ? 'cancer' : 'leo'
  if (month === 8) return day <= 22 ? 'leo' : 'virgo'
  if (month === 9) return day <= 22 ? 'virgo' : 'libra'
  if (month === 10) return day <= 22 ? 'libra' : 'scorpio'
  if (month === 11) return day <= 21 ? 'scorpio' : 'sagittarius'
  return day <= 21 ? 'sagittarius' : 'capricorn'
}

function readEmotionFeedback(raw, strict = false) {
  const result = emptyEmotionFeedback()
  if (raw === undefined || raw === null) return result
  if (typeof raw === 'string') {
    // v1.10 stored one free-text value; keep it as the general note when upgrading.
    result.note = readBoundedText(raw, 'Emotional feedback note', 'emotion-feedback-too-long', LIMITS.emotionNoteLength, strict)
    return result
  }
  if (!isRecord(raw)) {
    if (strict) throw new ApiError(400, 'invalid-request', 'Emotional feedback must be an object or a string.')
    return result
  }
  for (const emotion of EMOTION_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(raw, emotion) || raw[emotion] === undefined || raw[emotion] === null) continue
    const source = raw[emotion]
    if (!isRecord(source)) {
      if (strict) throw new ApiError(400, 'invalid-request', `Emotional feedback (${emotion}) must be an object.`)
      continue
    }
    for (const tier of EMOTION_TIERS) {
      result[emotion][tier] = readBoundedText(
        source[tier],
        `Emotional feedback (${emotion}, ${tier})`,
        'emotion-feedback-too-long',
        LIMITS.emotionCellLength,
        strict,
      )
    }
  }
  result.note = readBoundedText(raw.note, 'Emotional feedback note', 'emotion-feedback-too-long', LIMITS.emotionNoteLength, strict)
  return result
}

function readRelationships(raw, strict = false) {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) {
    if (strict) throw new ApiError(400, 'relationships-invalid', 'The relationship network must be an array.')
    return []
  }
  const result = []
  for (const item of raw) {
    if (!isRecord(item)) {
      if (strict) throw new ApiError(400, 'relationships-invalid', 'Each relationship network entry must be an object.')
      continue
    }
    const name = readBoundedText(item.name, 'Relationship character name', 'relationship-network-too-long', LIMITS.relationshipFieldLength, strict)
    const alias = readBoundedText(item.alias, 'Relationship alias', 'relationship-network-too-long', LIMITS.relationshipFieldLength, strict)
    const relation = readBoundedText(item.relation, 'Relationship relation', 'relationship-network-too-long', LIMITS.relationshipFieldLength, strict)
    const detail = readBoundedText(item.detail, 'Relationship detail', 'relationship-network-too-long', LIMITS.relationshipDetailLength, strict)
    if (name.length === 0 && alias.length === 0 && relation.length === 0 && detail.length === 0) continue
    if (name.length === 0 || relation.length === 0) {
      if (strict) throw new ApiError(400, 'relationship-network-incomplete', 'Each relationship needs a character name and a relation; detail is optional.')
      continue
    }
    if (result.length >= LIMITS.relationshipCount) {
      if (strict) throw new ApiError(400, 'relationships-too-many', `At most ${LIMITS.relationshipCount} relationship entries are allowed.`)
      break
    }
    result.push({ name, alias, relation, detail })
  }
  return result
}

function parsePersonaAttributes(body) {
  return {
    relationship: readRelationship(body.relationship, true),
    characterType: readCharacterType(body.characterType, true),
    blockEmoji: readBooleanFlag(body.blockEmoji, 'Persona emoji blocking', true),
    blockTime: readBooleanFlag(body.blockTime, 'Persona time blocking', true),
  }
}

function parsePersonaCharacter(body, strict = true) {
  return {
    species: readBoundedText(body.species, 'Persona species', 'species-too-long', LIMITS.species, strict),
    title: readBoundedText(body.title, 'Persona title', 'title-too-long', LIMITS.title, strict),
    aliases: readBoundedText(body.aliases, 'Persona aliases', 'aliases-too-long', LIMITS.aliases, strict),
    appearance: readBoundedText(body.appearance, 'Persona appearance', 'appearance-too-long', LIMITS.appearance, strict),
    personalitySurface: readBoundedText(body.personalitySurface, 'Persona surface personality', 'personality-surface-too-long', LIMITS.personalitySurface, strict),
    personalityCore: readBoundedText(body.personalityCore, 'Persona core personality', 'personality-core-too-long', LIMITS.personalityCore, strict),
    abilities: readBoundedText(body.abilities, 'Persona abilities', 'abilities-too-long', LIMITS.abilities, strict),
    weaknesses: readBoundedText(body.weaknesses, 'Persona weaknesses', 'weaknesses-too-long', LIMITS.weaknesses, strict),
    likes: readBoundedText(body.likes, 'Persona likes', 'likes-too-long', LIMITS.likes, strict),
    dislikes: readBoundedText(body.dislikes, 'Persona dislikes', 'dislikes-too-long', LIMITS.dislikes, strict),
    catchphrases: readBoundedText(body.catchphrases, 'Persona catchphrases', 'catchphrases-too-long', LIMITS.catchphrases, strict),
  }
}

function parseProfileExtras(body) {
  if (body.greeting !== undefined && body.greeting !== null && typeof body.greeting !== 'string') {
    throw new ApiError(400, 'invalid-request', 'Persona greeting must be a string.')
  }
  const greeting = typeof body.greeting === 'string' ? body.greeting.trim() : ''
  if (greeting.length > LIMITS.greeting) {
    throw new ApiError(400, 'greeting-too-long', `Persona greeting must be at most ${LIMITS.greeting} characters.`)
  }
  return {
    avatar: readAvatar(body.avatar, true),
    gender: readGender(body.gender, true),
    greeting,
    dialogues: readDialogues(body.dialogues, true),
  }
}

function parsePersonaStory(body) {
  const birthday = readBirthday(body.birthday, true)
  return {
    birthday,
    zodiac: zodiacForBirthday(birthday),
    mbti: readBoundedText(body.mbti, 'Persona MBTI', 'mbti-too-long', LIMITS.mbti, true),
    background: readBoundedText(body.background, 'Character background', 'background-too-long', LIMITS.background, true),
    speechStyle: readBoundedText(body.speechStyle, 'Speech style', 'speech-style-too-long', LIMITS.speechStyle, true),
    emotionFeedback: readEmotionFeedback(body.emotionFeedback, true),
    relationships: readRelationships(body.relationships, true),
  }
}

function readOptionalAddress(raw, label, code, limit) {
  if (raw === undefined || raw === null) return ''
  if (typeof raw !== 'string') {
    throw new ApiError(400, 'invalid-request', `${label} must be a string.`)
  }
  const value = raw.trim()
  if (value.length > limit) {
    throw new ApiError(400, code, `${label} must be at most ${limit} characters.`)
  }
  return value
}

function parsePersonaAddressDetails(body) {
  return {
    selfAddress: readOptionalAddress(body.selfAddress, 'Persona self-reference', 'self-address-too-long', LIMITS.selfAddress),
    deviceAddress: readOptionalAddress(body.deviceAddress, 'Device term', 'device-address-too-long', LIMITS.deviceAddress),
  }
}

function parsePersonaFields(body, { requireUserAddress = true } = {}) {
  if (typeof body.name !== 'string' || body.name.trim().length === 0) {
    throw new ApiError(400, 'name-required', 'Persona name is required.')
  }
  const name = body.name.trim()
  if (name.length > LIMITS.name) {
    throw new ApiError(400, 'name-too-long', `Persona name must be at most ${LIMITS.name} characters.`)
  }
  if (body.userAddress !== undefined && body.userAddress !== null && typeof body.userAddress !== 'string') {
    throw new ApiError(400, 'invalid-request', 'How the persona addresses the user must be a string.')
  }
  if (requireUserAddress && (typeof body.userAddress !== 'string' || body.userAddress.trim().length === 0)) {
    throw new ApiError(400, 'user-address-required', 'How the persona addresses the user is required.')
  }
  const userAddress = typeof body.userAddress === 'string' ? body.userAddress.trim() : ''
  if (userAddress.length > LIMITS.userAddress) {
    throw new ApiError(400, 'user-address-too-long', `How the persona addresses the user must be at most ${LIMITS.userAddress} characters.`)
  }
  if (body.identity !== undefined && body.identity !== null && typeof body.identity !== 'string') {
    throw new ApiError(400, 'invalid-request', 'Persona identity must be a string.')
  }
  const identity = typeof body.identity === 'string' ? body.identity.trim() : ''
  if (identity.length > LIMITS.identity) {
    throw new ApiError(400, 'identity-too-long', `Persona identity must be at most ${LIMITS.identity} characters.`)
  }
  if (body.description !== undefined && body.description !== null && typeof body.description !== 'string') {
    throw new ApiError(400, 'invalid-request', 'Persona description must be a string.')
  }
  const description = typeof body.description === 'string' ? body.description.trim() : ''
  if (description.length > LIMITS.description) {
    throw new ApiError(400, 'description-too-long', `Persona description must be at most ${LIMITS.description} characters.`)
  }
  if (typeof body.prompt !== 'string' || body.prompt.trim().length === 0) {
    throw new ApiError(400, 'prompt-required', 'Persona instructions are required.')
  }
  const prompt = body.prompt.trim()
  if (prompt.length > LIMITS.prompt) {
    throw new ApiError(400, 'prompt-too-long', `Persona instructions must be at most ${LIMITS.prompt} characters.`)
  }
  return { name, userAddress, identity, description, prompt }
}

function parseSaveBody(body) {
  const id = body.id === undefined || body.id === null ? undefined : body.id
  if (id !== undefined && (typeof id !== 'string' || id.length === 0 || id.length > 100)) {
    throw new ApiError(400, 'invalid-request', 'Persona id must be a non-empty string.')
  }
  const fields = parsePersonaFields(body)
  const organization = parsePersonaOrganization(body)
  const addressDetails = parsePersonaAddressDetails(body)
  const profileExtras = parseProfileExtras(body)
  const attributes = parsePersonaAttributes(body)
  const story = parsePersonaStory(body)
  const character = parsePersonaCharacter(body)
  const expectedRevision = body.expectedRevision
  if (expectedRevision !== undefined && expectedRevision !== null
    && (!Number.isInteger(expectedRevision) || expectedRevision < 1)) {
    throw new ApiError(400, 'invalid-request', 'Persona revision must be a positive integer.')
  }
  return { id, ...fields, ...addressDetails, ...profileExtras, ...attributes, ...story, ...character, ...organization, expectedRevision: expectedRevision ?? undefined }
}

function parseImportBody(body) {
  const version = body.version
  if (body.format !== IMPORT_FORMAT || !Number.isInteger(version) || version < 1 || version > IMPORT_VERSION) {
    throw new ApiError(400, 'invalid-import', 'Unsupported persona import format or version.')
  }
  if (!Array.isArray(body.personas) || body.personas.length === 0) {
    throw new ApiError(400, 'invalid-import', 'The import file does not contain any personas.')
  }
  return body.personas.map((candidate, index) => {
    if (!isRecord(candidate)) {
      throw new ApiError(400, 'invalid-import', `Persona ${index + 1} must be an object.`)
    }
    try {
      const fields = parsePersonaFields(candidate, { requireUserAddress: false })
      const addressDetails = version >= 3
        ? parsePersonaAddressDetails(candidate)
        : { selfAddress: '', deviceAddress: '' }
      const organization = version >= 2
        ? parsePersonaOrganization(candidate)
        : { tags: [], favorite: false }
      const profileExtras = version >= 4
        ? parseProfileExtras(candidate)
        : { avatar: '', gender: 'undisclosed', greeting: '', dialogues: [] }
      const attributes = version >= 5 ? parsePersonaAttributes(candidate) : { ...EMPTY_ATTRIBUTES }
      const story = version >= 6 ? parsePersonaStory(candidate) : emptyStory()
      const character = version >= 8 ? parsePersonaCharacter(candidate) : emptyCharacter()
      return { ...fields, ...addressDetails, ...profileExtras, ...attributes, ...story, ...character, ...organization }
    } catch (error) {
      if (error instanceof ApiError) {
        throw new ApiError(400, error.code, `Persona ${index + 1}: ${error.message}`)
      }
      throw error
    }
  })
}

function parseDeleteBody(body) {
  if (typeof body.id !== 'string' || body.id.length === 0) {
    throw new ApiError(400, 'invalid-request', 'Persona id is required.')
  }
  return body.id
}

function parseSelectBody(body) {
  if (typeof body.sessionId !== 'string' || body.sessionId.length === 0 || body.sessionId.length > 200) {
    throw new ApiError(400, 'session-required', 'Session id is required.')
  }
  if (body.personaId !== null && (typeof body.personaId !== 'string' || body.personaId.length === 0)) {
    throw new ApiError(400, 'invalid-request', 'Persona id must be a string or null.')
  }
  return { sessionId: body.sessionId, personaId: body.personaId }
}

export {
  emptyBirthday, emptyEmotionFeedback, emptyStory, emptyCharacter, mappedAttribute,
  emptyState, normalizeState, personaContextText,
  parseSaveBody, parseImportBody, parseDeleteBody, parseSelectBody,
  parsePersonaFields, parsePersonaAddressDetails, parseProfileExtras, parsePersonaAttributes, parsePersonaStory, parsePersonaCharacter,
}
