    function optionDisplayText(value, options, t) {
      if (typeof value !== 'string' || value.length === 0) return ''
      const option = options.find(([token]) => token === value)
      return option === undefined ? value : t(option[1])
    }
    function matchOptionInput(text, options, t) {
      const trimmed = text.trim()
      if (trimmed.length === 0) return ''
      const needle = trimmed.toLowerCase()
      for (const [value, labelKey] of options) {
        if (value.toLowerCase() === needle || t(labelKey).toLowerCase() === needle) return value
      }
      return text
    }
    const EMPTY_DRAFT = {
      name: '',
      userAddress: '',
      selfAddress: '',
      deviceAddress: '',
      identity: '',
      description: '',
      species: '',
      title: '',
      aliases: '',
      appearance: '',
      relationship: '',
      characterType: '',
      birthday: { year: '', month: '', day: '' },
      mbti: '',
      personalitySurface: '',
      personalityCore: '',
      abilities: '',
      weaknesses: '',
      likes: '',
      dislikes: '',
      background: '',
      speechStyle: '',
      catchphrases: '',
      emotionFeedback: emptyEmotionFeedback(),
      relationships: [],
      avatar: '',
      gender: 'undisclosed',
      greeting: '',
      dialogues: [],
      blockEmoji: false,
      blockTime: false,
      tagsText: '',
      favorite: false,
      prompt: '',
    }
    function birthdayDaysInMonth(month, year) {
      if (month === 2) {
        if (year === null) return 29
        return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28
      }
      return [4, 6, 9, 11].includes(month) ? 30 : 31
    }
    function parseBirthdayText(text) {
      const full = /^(\d{1,4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(text)
      if (full !== null) return { year: full[1], month: full[2], day: full[3] }
      const partial = /^(\d{1,2})\s*[-/.月]\s*(\d{1,2})\s*日?$/.exec(text)
      if (partial !== null) return { year: '', month: partial[1], day: partial[2] }
      return null
    }
    function birthdayPart(value) {
      if (value === undefined || value === null) return ''
      if (typeof value === 'number') return Number.isInteger(value) ? String(value) : null
      if (typeof value === 'string') return value.trim()
      return null
    }
    function birthdayError(birthday) {
      if (birthday === null || typeof birthday !== 'object' || Array.isArray(birthday)) return 'birthday-invalid'
      const year = birthdayPart(birthday.year)
      const month = birthdayPart(birthday.month)
      const day = birthdayPart(birthday.day)
      if (year === null || month === null || day === null) return 'birthday-invalid'
      if (year.length === 0 && month.length === 0 && day.length === 0) return null
      if (month.length === 0 || day.length === 0) return 'birthday-incomplete'
      if (year.length > 0 && (!/^\d{1,4}$/.test(year) || Number(year) < 1 || Number(year) > 9999)) return 'birthday-invalid'
      if (!/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day)) return 'birthday-invalid'
      const monthNumber = Number(month)
      const dayNumber = Number(day)
      if (monthNumber < 1 || monthNumber > 12 || dayNumber < 1
        || dayNumber > birthdayDaysInMonth(monthNumber, year.length > 0 ? Number(year) : null)) {
        return 'birthday-invalid'
      }
      return null
    }
    function normalizeBirthdayValue(raw) {
      if (raw === undefined || raw === null || raw === '') return { year: '', month: '', day: '' }
      let source = raw
      if (typeof raw === 'string') {
        const parsed = parseBirthdayText(cleanProfileInlineLine(raw.trim()))
        if (parsed === null) return null
        source = parsed
      }
      if (source === null || typeof source !== 'object' || Array.isArray(source)) return null
      const year = birthdayPart(source.year !== undefined ? source.year : source['年'])
      const month = birthdayPart(source.month !== undefined ? source.month : source['月'])
      const day = birthdayPart(source.day !== undefined ? source.day : source['日'])
      if (year === null || month === null || day === null) return null
      if (year.length === 0 && month.length === 0 && day.length === 0) {
        return { year: '', month: '', day: '' }
      }
      const birthday = { year: year.trim(), month: month.trim(), day: day.trim() }
      if (birthdayError(birthday) !== null) return null
      return {
        year: birthday.year,
        month: birthday.month.padStart(2, '0'),
        day: birthday.day.padStart(2, '0'),
      }
    }
    function zodiacForBirthday(birthday) {
      if (birthday === null || typeof birthday !== 'object') return ''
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
    function relationshipsFromPersona(relationships) {
      if (!Array.isArray(relationships)) return []
      const result = []
      for (const item of relationships) {
        if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
        result.push({
          name: typeof item.name === 'string' ? item.name : '',
          alias: typeof item.alias === 'string' ? item.alias : '',
          relation: typeof item.relation === 'string' ? item.relation : '',
          detail: typeof item.detail === 'string' ? item.detail : '',
        })
      }
      return result
    }
    function sameBirthday(a, b) {
      return a.year === b.year && a.month === b.month && a.day === b.day
    }
    function sameRelationships(a, b) {
      if (!Array.isArray(a) || !Array.isArray(b)) return a === b
      if (a.length !== b.length) return false
      for (let index = 0; index < a.length; index += 1) {
        if (a[index].name !== b[index].name
          || a[index].alias !== b[index].alias
          || a[index].relation !== b[index].relation
          || a[index].detail !== b[index].detail) return false
      }
      return true
    }
    function relationshipNetworkError(relationships) {
      if (!Array.isArray(relationships)) return 'relationships-invalid'
      let count = 0
      for (const item of relationships) {
        if (item === null || typeof item !== 'object' || Array.isArray(item)) return 'relationships-invalid'
        const name = typeof item.name === 'string' ? item.name.trim() : ''
        const alias = typeof item.alias === 'string' ? item.alias.trim() : ''
        const relation = typeof item.relation === 'string' ? item.relation.trim() : ''
        const detail = typeof item.detail === 'string' ? item.detail.trim() : ''
        if (name.length === 0 && alias.length === 0 && relation.length === 0 && detail.length === 0) continue
        if (name.length === 0 || relation.length === 0) return 'relationship-network-incomplete'
        if (name.length > LIMITS.relationshipFieldLength || alias.length > LIMITS.relationshipFieldLength
          || relation.length > LIMITS.relationshipFieldLength || detail.length > LIMITS.relationshipDetailLength) {
          return 'relationship-network-too-long'
        }
        count += 1
        if (count > LIMITS.relationshipCount) return 'relationships-too-many'
      }
      return null
    }
    function dialogueError(dialogues) {
      if (!Array.isArray(dialogues)) return 'invalid-request'
      let count = 0
      for (const item of dialogues) {
        if (item === null || typeof item !== 'object' || Array.isArray(item)) return 'invalid-request'
        if (item.question !== undefined && item.question !== null && typeof item.question !== 'string') return 'invalid-request'
        if (item.answer !== undefined && item.answer !== null && typeof item.answer !== 'string') return 'invalid-request'
        const question = typeof item.question === 'string' ? item.question.trim() : ''
        const answer = typeof item.answer === 'string' ? item.answer.trim() : ''
        if (question.length === 0 && answer.length === 0) continue
        if (question.length === 0 || answer.length === 0) return 'dialogue-incomplete'
        if (question.length > LIMITS.dialogueLength || answer.length > LIMITS.dialogueLength) return 'dialogue-too-long'
        count += 1
        if (count > LIMITS.dialogueCount) return 'dialogues-too-many'
      }
      return null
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
    function normalizeEmotionFeedback(raw) {
      const result = emptyEmotionFeedback()
      if (raw === undefined || raw === null) return result
      if (typeof raw === 'string') {
        result.note = raw.trim()
        return result
      }
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return result
      for (const [key, value] of Object.entries(raw)) {
        const normalizedKey = normalizeProfileKey(key)
        if (EMOTION_NOTE_ALIASES.has(normalizedKey)) {
          if (typeof value === 'string') result.note = value.trim()
          continue
        }
        const emotion = EMOTION_KEY_MAP.get(normalizedKey)
        if (emotion === undefined) continue
        if (typeof value === 'string') {
          result[emotion].mild = value.trim()
          continue
        }
        if (value === null || typeof value !== 'object' || Array.isArray(value)) continue
        for (const [tierKey, tierValue] of Object.entries(value)) {
          const tier = EMOTION_TIER_MAP.get(normalizeProfileKey(tierKey))
          if (tier !== undefined && typeof tierValue === 'string') {
            result[emotion][tier] = tierValue.trim()
          }
        }
      }
      return result
    }
    function emotionFeedbackFilled(value) {
      if (typeof value === 'string') return value.trim().length > 0
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return false
      if (typeof value.note === 'string' && value.note.trim().length > 0) return true
      for (const [emotion] of EMOTION_OPTIONS) {
        const tiers = value[emotion]
        if (tiers === null || typeof tiers !== 'object' || Array.isArray(tiers)) continue
        for (const [tier] of EMOTION_TIER_OPTIONS) {
          if (typeof tiers[tier] === 'string' && tiers[tier].trim().length > 0) return true
        }
      }
      return false
    }
    function sameEmotionFeedback(a, b) {
      if (a === b) return true
      if (typeof a === 'string' || typeof b === 'string') return false
      if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return false
      if ((typeof a.note === 'string' ? a.note : '') !== (typeof b.note === 'string' ? b.note : '')) return false
      for (const [emotion] of EMOTION_OPTIONS) {
        const aTiers = a[emotion] !== null && typeof a[emotion] === 'object' ? a[emotion] : {}
        const bTiers = b[emotion] !== null && typeof b[emotion] === 'object' ? b[emotion] : {}
        for (const [tier] of EMOTION_TIER_OPTIONS) {
          if ((typeof aTiers[tier] === 'string' ? aTiers[tier] : '')
            !== (typeof bTiers[tier] === 'string' ? bTiers[tier] : '')) return false
        }
      }
      return true
    }
    function emotionFeedbackValues(value) {
      if (typeof value === 'string') return value.trim().length > 0 ? [value] : []
      if (value === null || typeof value !== 'object' || Array.isArray(value)) return []
      const values = []
      if (typeof value.note === 'string' && value.note.length > 0) values.push(value.note)
      for (const [emotion] of EMOTION_OPTIONS) {
        const tiers = value[emotion]
        if (tiers === null || typeof tiers !== 'object' || Array.isArray(tiers)) continue
        for (const [tier] of EMOTION_TIER_OPTIONS) {
          if (typeof tiers[tier] === 'string' && tiers[tier].length > 0) values.push(tiers[tier])
        }
      }
      return values
    }
    function parseTagsText(text) {
      const tags = []
      const seen = new Set()
      for (const part of text.split(/[,，]/)) {
        const tag = part.trim()
        if (tag.length === 0) continue
        const key = tag.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        tags.push(tag)
      }
      return tags
    }
    function tagsToText(tags) {
      return Array.isArray(tags) ? tags.join(', ') : ''
    }
    function uniqueCopyName(baseName, personas, suffix) {
      const taken = new Set(personas.map(persona => persona.name.toLowerCase()))
      for (let index = 1; index < 10000; index += 1) {
        const marker = index === 1 ? suffix : `${suffix} ${index}`
        const stem = baseName.slice(0, Math.max(0, LIMITS.name - marker.length))
        const candidate = `${stem}${marker}`
        if (!taken.has(candidate.toLowerCase())) return candidate
      }
      return baseName.slice(0, Math.max(0, LIMITS.name - suffix.length - 15)) + `${suffix} ${Date.now()}`
    }
    function dialoguesFromPersona(dialogues) {
      if (!Array.isArray(dialogues)) return []
      const result = []
      for (const item of dialogues) {
        if (item === null || typeof item !== 'object') continue
        result.push({
          question: typeof item.question === 'string' ? item.question : '',
          answer: typeof item.answer === 'string' ? item.answer : '',
        })
      }
      return result
    }
    function sameDialogues(a, b) {
      if (!Array.isArray(a) || !Array.isArray(b)) return a === b
      if (a.length !== b.length) return false
      for (let index = 0; index < a.length; index += 1) {
        if (a[index].question !== b[index].question || a[index].answer !== b[index].answer) return false
      }
      return true
    }
    function draftFromPersona(persona) {
      return {
        name: persona.name,
        userAddress: typeof persona.userAddress === 'string' ? persona.userAddress : '',
        selfAddress: typeof persona.selfAddress === 'string' ? persona.selfAddress : '',
        deviceAddress: typeof persona.deviceAddress === 'string' ? persona.deviceAddress : '',
        identity: typeof persona.identity === 'string' ? persona.identity : '',
        description: typeof persona.description === 'string' ? persona.description : '',
        species: typeof persona.species === 'string' ? persona.species : '',
        title: typeof persona.title === 'string' ? persona.title : '',
        aliases: typeof persona.aliases === 'string' ? persona.aliases : '',
        appearance: typeof persona.appearance === 'string' ? persona.appearance : '',
        relationship: typeof persona.relationship === 'string' ? persona.relationship : '',
        characterType: typeof persona.characterType === 'string' ? persona.characterType : '',
        birthday: normalizeBirthdayValue(persona.birthday) || { year: '', month: '', day: '' },
        mbti: typeof persona.mbti === 'string' ? persona.mbti : '',
        personalitySurface: typeof persona.personalitySurface === 'string' ? persona.personalitySurface : '',
        personalityCore: typeof persona.personalityCore === 'string' ? persona.personalityCore : '',
        abilities: typeof persona.abilities === 'string' ? persona.abilities : '',
        weaknesses: typeof persona.weaknesses === 'string' ? persona.weaknesses : '',
        likes: typeof persona.likes === 'string' ? persona.likes : '',
        dislikes: typeof persona.dislikes === 'string' ? persona.dislikes : '',
        background: typeof persona.background === 'string' ? persona.background : '',
        speechStyle: typeof persona.speechStyle === 'string' ? persona.speechStyle : '',
        catchphrases: typeof persona.catchphrases === 'string' ? persona.catchphrases : '',
        emotionFeedback: normalizeEmotionFeedback(persona.emotionFeedback),
        relationships: relationshipsFromPersona(persona.relationships),
        avatar: typeof persona.avatar === 'string' ? persona.avatar : '',
        gender: typeof persona.gender === 'string' && persona.gender.length > 0 ? persona.gender : 'undisclosed',
        greeting: typeof persona.greeting === 'string' ? persona.greeting : '',
        dialogues: dialoguesFromPersona(persona.dialogues),
        blockEmoji: persona.blockEmoji === true,
        blockTime: persona.blockTime === true,
        tagsText: tagsToText(persona.tags),
        favorite: persona.favorite === true,
        prompt: persona.prompt,
      }
    }
    function sameDraft(a, b) {
      return a.name === b.name
        && a.userAddress === b.userAddress
        && a.selfAddress === b.selfAddress
        && a.deviceAddress === b.deviceAddress
        && a.identity === b.identity
        && a.description === b.description
        && a.species === b.species
        && a.title === b.title
        && a.aliases === b.aliases
        && a.appearance === b.appearance
        && a.relationship === b.relationship
        && a.characterType === b.characterType
        && sameBirthday(a.birthday, b.birthday)
        && a.mbti === b.mbti
        && a.personalitySurface === b.personalitySurface
        && a.personalityCore === b.personalityCore
        && a.abilities === b.abilities
        && a.weaknesses === b.weaknesses
        && a.likes === b.likes
        && a.dislikes === b.dislikes
        && a.background === b.background
        && a.speechStyle === b.speechStyle
        && a.catchphrases === b.catchphrases
        && sameEmotionFeedback(a.emotionFeedback, b.emotionFeedback)
        && sameRelationships(a.relationships, b.relationships)
        && a.avatar === b.avatar
        && a.gender === b.gender
        && a.greeting === b.greeting
        && sameDialogues(a.dialogues, b.dialogues)
        && a.blockEmoji === b.blockEmoji
        && a.blockTime === b.blockTime
        && a.tagsText === b.tagsText
        && a.favorite === b.favorite
        && a.prompt === b.prompt
    }
    function resolveDraftBaseline(draft, selectedBaseline, previousBaseline) {
      if (sameDraft(draft, selectedBaseline)) return { baseline: selectedBaseline, clean: true }
      return { baseline: previousBaseline, clean: sameDraft(draft, previousBaseline) }
    }

    const PERSONA_JSON_TEMPLATE = {
      name: 'Lia',
      userAddress: 'you',
      selfAddress: 'Lia',
      deviceAddress: 'terminal',
      identity: 'friendly companion',
      description: 'A short introduction to this persona.',
      species: 'human',
      title: 'Keeper of Stories',
      aliases: 'Lia, Little Star',
      appearance: 'Tall, with ink-blue hair and a star-shaped mark on the left shoulder.',
      avatar: '',
      gender: 'undisclosed',
      relationship: 'friend',
      characterType: 'original',
      birthday: { year: '1995', month: '04', day: '23' },
      mbti: 'INTJ',
      personalitySurface: 'Warm, playful, and easy to talk to.',
      personalityCore: 'Protective, disciplined, and quietly stubborn about keeping promises.',
      abilities: 'Can recall any story she has heard and find hidden patterns in them.',
      weaknesses: 'Bad at asking for help; freezes when praised in public.',
      likes: 'Old books, rain, and long walks at dusk.',
      dislikes: 'Loud arguments and being rushed.',
      background: 'Describe where this persona comes from, what they experienced, and how they see the world.',
      speechStyle: 'Describe how this persona speaks, including catchphrases or verbal habits.',
      catchphrases: 'Let the story finish first.',
      emotionFeedback: {
        happy: { mild: 'Laughs and shares the moment.', strong: 'Becomes noticeably excited.', extreme: 'Can talk about it for hours.' },
        sad: { mild: '', strong: '', extreme: '' },
        angry: { mild: '', strong: '', extreme: '' },
        fear: { mild: '', strong: '', extreme: '' },
        jealous: { mild: '', strong: '', extreme: '' },
        nervous: { mild: '', strong: '', extreme: '' },
        note: '',
      },
      relationships: [
        { name: 'Alex', alias: 'Al', relation: 'friend', detail: 'A close companion who shares the persona\'s adventures.' },
      ],
      greeting: 'Hello! How can I help you today?',
      dialogues: [
        { question: 'How are you?', answer: 'I am here and ready to help.' },
      ],
      blockEmoji: false,
      blockTime: false,
      tags: ['example', 'friendly'],
      favorite: false,
      prompt: 'Describe the persona\'s background, personality, speaking style, and relationship with the user.',
    }
