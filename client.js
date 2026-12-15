window.__ModuleLoader__.load({
  id: '@local/persona-workbench',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useRef, useState } = React

    const NS = 'persona-workbench'
    const PANEL_ID = 'persona-workbench'
    const BASE = 'persona-workbench'
    const LIMITS = { name: 80, userAddress: 80, selfAddress: 80, deviceAddress: 80, identity: 240, description: 240, gender: 80, relationship: 80, characterType: 80, mbti: 32, background: 8000, speechStyle: 2000, emotionCellLength: 500, emotionNoteLength: 4000, relationshipCount: 20, relationshipFieldLength: 80, relationshipDetailLength: 1000, voice: 160, greeting: 2000, dialogueCount: 20, dialogueLength: 1000, prompt: 16000, tagCount: 10, tagLength: 32 }
    const EXPORT_FORMAT = 'dsh-persona-workbench'
    const EXPORT_VERSION = 7
    const IMPORT_MAX_BYTES = 10 * 1024 * 1024
    const AI_SOURCE_MAX = 20_000
    const AI_TIMEOUT_MS = 120_000
    const AVATAR_MAX_BYTES = 256 * 1024
    const AVATAR_DATA_MAX = 400000
    const GENDER_OPTIONS = [
      ['male', 'workbench.genderMale'],
      ['female', 'workbench.genderFemale'],
      ['undisclosed', 'workbench.genderUndisclosed'],
    ]
    const RELATIONSHIP_OPTIONS = [
      ['lover', 'workbench.relationshipLover'],
      ['friend', 'workbench.relationshipFriend'],
      ['family', 'workbench.relationshipFamily'],
      ['pet', 'workbench.relationshipPet'],
      ['other', 'workbench.relationshipOther'],
    ]
    const CHARACTER_TYPE_OPTIONS = [
      ['original', 'workbench.characterTypeOriginal'],
      ['fanwork', 'workbench.characterTypeFanwork'],
      ['idol', 'workbench.characterTypeIdol'],
      ['historical', 'workbench.characterTypeHistorical'],
      ['ai-tool', 'workbench.characterTypeAiTool'],
      ['other', 'workbench.characterTypeOther'],
    ]
    const ZODIAC_OPTIONS = [
      ['aries', 'workbench.zodiacAries'],
      ['taurus', 'workbench.zodiacTaurus'],
      ['gemini', 'workbench.zodiacGemini'],
      ['cancer', 'workbench.zodiacCancer'],
      ['leo', 'workbench.zodiacLeo'],
      ['virgo', 'workbench.zodiacVirgo'],
      ['libra', 'workbench.zodiacLibra'],
      ['scorpio', 'workbench.zodiacScorpio'],
      ['sagittarius', 'workbench.zodiacSagittarius'],
      ['capricorn', 'workbench.zodiacCapricorn'],
      ['aquarius', 'workbench.zodiacAquarius'],
      ['pisces', 'workbench.zodiacPisces'],
    ]
    const EMOTION_OPTIONS = [
      ['happy', 'workbench.emotionHappy'],
      ['sad', 'workbench.emotionSad'],
      ['angry', 'workbench.emotionAngry'],
      ['fear', 'workbench.emotionFear'],
      ['jealous', 'workbench.emotionJealous'],
      ['nervous', 'workbench.emotionNervous'],
    ]
    const EMOTION_TIER_OPTIONS = [
      ['mild', 'workbench.emotionTierMild'],
      ['strong', 'workbench.emotionTierStrong'],
      ['extreme', 'workbench.emotionTierExtreme'],
    ]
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
    const EMPTY_DRAFT = { name: '', userAddress: '', selfAddress: '', deviceAddress: '', identity: '', description: '', relationship: '', characterType: '', birthday: { year: '', month: '', day: '' }, mbti: '', background: '', speechStyle: '', emotionFeedback: emptyEmotionFeedback(), relationships: [], avatar: '', gender: 'undisclosed', greeting: '', dialogues: [], voice: '', blockEmoji: false, blockTime: false, tagsText: '', favorite: false, prompt: '' }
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
        relationship: typeof persona.relationship === 'string' ? persona.relationship : '',
        characterType: typeof persona.characterType === 'string' ? persona.characterType : '',
        birthday: normalizeBirthdayValue(persona.birthday) || { year: '', month: '', day: '' },
        mbti: typeof persona.mbti === 'string' ? persona.mbti : '',
        background: typeof persona.background === 'string' ? persona.background : '',
        speechStyle: typeof persona.speechStyle === 'string' ? persona.speechStyle : '',
        emotionFeedback: normalizeEmotionFeedback(persona.emotionFeedback),
        relationships: relationshipsFromPersona(persona.relationships),
        avatar: typeof persona.avatar === 'string' ? persona.avatar : '',
        gender: typeof persona.gender === 'string' && persona.gender.length > 0 ? persona.gender : 'undisclosed',
        greeting: typeof persona.greeting === 'string' ? persona.greeting : '',
        dialogues: dialoguesFromPersona(persona.dialogues),
        voice: typeof persona.voice === 'string' ? persona.voice : '',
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
        && a.relationship === b.relationship
        && a.characterType === b.characterType
        && sameBirthday(a.birthday, b.birthday)
        && a.mbti === b.mbti
        && a.background === b.background
        && a.speechStyle === b.speechStyle
        && sameEmotionFeedback(a.emotionFeedback, b.emotionFeedback)
        && sameRelationships(a.relationships, b.relationships)
        && a.avatar === b.avatar
        && a.gender === b.gender
        && a.greeting === b.greeting
        && sameDialogues(a.dialogues, b.dialogues)
        && a.voice === b.voice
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
      avatar: '',
      gender: 'undisclosed',
      relationship: 'friend',
      characterType: 'original',
      birthday: { year: '1995', month: '04', day: '23' },
      mbti: 'INTJ',
      background: 'Describe where this persona comes from, what they experienced, and how they see the world.',
      speechStyle: 'Describe how this persona speaks, including catchphrases or verbal habits.',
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
      voice: '',
      blockEmoji: false,
      blockTime: false,
      tags: ['example', 'friendly'],
      favorite: false,
      prompt: 'Describe the persona\'s background, personality, speaking style, and relationship with the user.',
    }

    function normalizeProfileKey(text) {
      return String(text)
        .replace(/[（(][^（）()]*[）)]/g, '')
        .replace(/[\s_\-—–:：/\\|·•、，,。.;；!！?？"'“”‘’]+/g, '')
        .replace(/[*`~#]+/g, '')
        .toLowerCase()
    }

    function normalizeProfileValue(text) {
      return String(text).trim().toLowerCase().replace(/\s+/g, '')
    }

    function makeNormalizedMap(entries, normalize = normalizeProfileKey) {
      const map = new Map()
      for (const [canonical, aliases] of Object.entries(entries)) {
        for (const alias of aliases) map.set(normalize(alias), canonical)
      }
      return map
    }

    function cleanProfileInlineLine(line) {
      return String(line)
        .replace(/^(?:[-*+]|\d+[.、)])\s+/, '')
        .replace(/^[*_`]+/, '')
        .replace(/[*_`]+$/, '')
        .trim()
    }

    const PROFILE_FIELD_ALIASES = makeNormalizedMap({
      name: ['name', 'nickname', '角色名字', '角色名', '名字', '昵称', '名称'],
      avatar: ['avatar', 'image', '角色头像', '头像', '形象'],
      gender: ['gender', 'sex', '角色性别', '性别'],
      description: ['description', 'summary', 'intro', 'introduction', 'about', 'Public summary', '角色简介', '简介', '角色介绍', '介绍', '对外简介'],
      prompt: ['prompt', 'settings', 'details', 'Persona details', '角色设定', '设定', '详细设定', '人设', '人设内容', '角色描述'],
      relationship: ['relationship', 'relation', '角色关系', '关系', '与用户关系', '和用户的关系'],
      voice: ['voice', 'voiceId', 'Character voice', '角色声音', '声音', '音色', '语音'],
      characterType: ['characterType', 'character_type', 'type', 'category', '角色类型', '类型', '角色分类'],
      birthday: ['birthday', 'birthDate', '出生日期', '生日', '出生年月日'],
      zodiac: ['zodiac', '星座', '星象'],
      mbti: ['mbti', 'MBTI', '人格类型'],
      background: ['background', 'Character background', '角色背景', '背景', '背景故事', '人物背景', '角色经历', '经历'],
      speechStyle: ['speechStyle', 'speakingStyle', '说话风格', '语言风格', '口癖', '语气风格'],
      emotionFeedback: ['emotionFeedback', 'emotionalFeedback', '情绪反馈', '情绪表现', '情感反馈'],
      relationships: ['relationships', 'relationshipNetwork', '人物关系', '关系网络', '关系网', '人际关系'],
      blockEmoji: ['blockEmoji', 'block_emoji', 'noEmoji', '屏蔽emoji', '屏蔽表情', '禁用emoji', '禁止emoji', '屏蔽表情符号'],
      blockTime: ['blockTime', 'block_time', 'noTime', '屏蔽时间', '禁用时间', '屏蔽时间感知', '时间屏蔽'],
      userAddress: ['userAddress', 'formOfAddress', 'address', '称呼', '对用户的称呼', '用户称呼', '称呼用户'],
      selfAddress: ['selfAddress', 'selfReference', '自称', '角色自称'],
      deviceAddress: ['deviceAddress', 'deviceTerm', '设备称呼', '设备'],
      identity: ['identity', '身份', '角色身份'],
      greeting: ['greeting', 'opening', 'openingLine', '开场白', '开场'],
      dialogues: ['dialogues', 'dialogue', 'dialogueStyle', 'dialogStyle', '对话风格', '对话示例', '示例对话', '对话', '话风'],
      tags: ['tags', 'tag', '标签', '标签分类'],
      favorite: ['favorite', 'favourite', '收藏', '是否收藏'],
    })

    const GENDER_VALUE_MAP = makeNormalizedMap({
      male: ['male', '男', '男性', '男生'],
      female: ['female', '女', '女性', '女生'],
      undisclosed: ['undisclosed', '暂不透露', '保密', '未透露', '未知', '不透露'],
    }, normalizeProfileValue)

    const RELATIONSHIP_VALUE_MAP = makeNormalizedMap({
      lover: ['lover', '恋人', '爱人', '情侣', '男友', '女友'],
      friend: ['friend', '朋友', '好友', '挚友'],
      family: ['family', '亲人', '家人', '亲属'],
      pet: ['pet', '宠物'],
      other: ['other', '其他', '其它'],
    }, normalizeProfileValue)

    const CHARACTER_TYPE_VALUE_MAP = makeNormalizedMap({
      original: ['original', '原创', '原创角色'],
      fanwork: ['fanwork', 'fan', 'derivative', '二创', '二创角色', '同人'],
      idol: ['idol', '偶像', '偶像明星', '明星'],
      historical: ['historical', '历史', '历史人物'],
      'ai-tool': ['ai-tool', 'AI工具', 'AI 工具'],
      other: ['other', '其他', '其它'],
    }, normalizeProfileValue)

    const BOOLEAN_VALUE_MAP = makeNormalizedMap({
      true: ['true', '1', 'yes', 'y', 'on', '是', '开启', '启用', '屏蔽', '需要', '对', '√'],
      false: ['false', '0', 'no', 'n', 'off', '否', '关闭', '禁用', '不需要', '不用', '不打勾', '×', 'x'],
    })
    const EMOTION_NOTE_ALIASES = new Set(['note', 'notes', '备注', '补充说明', '补充', '说明'].map(alias => normalizeProfileKey(alias)))
    const EMOTION_KEY_MAP = makeNormalizedMap({
      happy: ['happy', 'joy', '开心', '高兴', '快乐'],
      sad: ['sad', 'sadness', '悲伤', '难过', '伤心'],
      angry: ['angry', 'anger', '愤怒', '生气'],
      fear: ['fear', 'fearful', '恐惧', '害怕'],
      jealous: ['jealous', 'jealousy', '嫉妒', '吃醋'],
      nervous: ['nervous', 'nervousness', '紧张', '焦虑'],
    })
    const EMOTION_TIER_MAP = makeNormalizedMap({
      mild: ['mild', 'low', 'base', 'normal', '普通', '轻度', '常态'],
      strong: ['strong', 'high', 'very', '强烈', '很强', '很'],
      extreme: ['extreme', 'max', 'intense', '极端', '极强', '十分'],
    })

    function normalizeProfileBoolean(value) {
      if (typeof value === 'boolean') return value
      if (typeof value === 'number') {
        if (value === 1) return true
        if (value === 0) return false
        return null
      }
      if (typeof value === 'string') {
        const mapped = BOOLEAN_VALUE_MAP.get(normalizeProfileKey(value))
        if (mapped === 'true') return true
        if (mapped === 'false') return false
      }
      return null
    }

    function normalizeProfileTags(value) {
      const parts = []
      if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === 'string') parts.push(...item.split(/[,，、\n]/))
        }
      } else if (typeof value === 'string') {
        parts.push(...value.split(/[,，、\n]/))
      }
      const tags = []
      const seen = new Set()
      for (const part of parts) {
        const tag = part.trim()
        if (tag.length === 0) continue
        const key = tag.toLowerCase()
        if (seen.has(key)) continue
        seen.add(key)
        tags.push(tag)
      }
      return tags
    }

    function parseDialoguesText(text) {
      const rows = []
      let current = null
      let mode = null
      const questionPattern = /^(?:[-*+]\s*)?(?:\*\*|__)?(?:Q\d*|问题|问|用户|User|You)(?:\*\*|__)?\s*[:：]\s*(.*)$/i
      const answerPattern = /^(?:[-*+]\s*)?(?:\*\*|__)?(?:A\d*|回答|答|角色|Persona|Assistant)(?:\*\*|__)?\s*[:：]\s*(.*)$/i
      const flush = () => {
        if (current !== null) {
          const question = current.question.trim()
          const answer = current.answer.trim()
          if (question.length > 0 && answer.length > 0) rows.push({ question, answer })
        }
        current = null
        mode = null
      }
      for (const rawLine of String(text).split(/\r?\n/)) {
        const line = rawLine.trim()
        if (line.length === 0) {
          if (current !== null && mode !== null) current[mode] += '\n'
          continue
        }
        const questionMatch = questionPattern.exec(line)
        if (questionMatch !== null) {
          flush()
          current = { question: questionMatch[1].trim(), answer: '' }
          mode = 'question'
          continue
        }
        const answerMatch = answerPattern.exec(line)
        if (answerMatch !== null) {
          if (current === null) current = { question: '', answer: '' }
          current.answer = answerMatch[1].trim()
          mode = 'answer'
          continue
        }
        if (current !== null && mode !== null) {
          current[mode] = current[mode].length > 0 ? `${current[mode]}\n${line}` : line
        }
      }
      flush()
      return rows
    }

    function normalizeProfileDialogues(value) {
      if (typeof value === 'string') return parseDialoguesText(value)
      if (!Array.isArray(value)) return []
      const rows = []
      for (const item of value) {
        if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
        const question = typeof item.question === 'string'
          ? item.question.trim()
          : typeof item.q === 'string'
            ? item.q.trim()
            : typeof item['问题'] === 'string'
              ? item['问题'].trim()
              : typeof item['问'] === 'string' ? item['问'].trim() : ''
        const answer = typeof item.answer === 'string'
          ? item.answer.trim()
          : typeof item.a === 'string'
            ? item.a.trim()
            : typeof item['回答'] === 'string'
              ? item['回答'].trim()
              : typeof item['答'] === 'string' ? item['答'].trim() : ''
        if (question.length > 0 && answer.length > 0) rows.push({ question, answer })
      }
      return rows
    }

    function normalizeProfileRelationships(value) {
      const rows = []
      const pushRow = (nameRaw, aliasRaw, relationRaw, detailRaw) => {
        const name = typeof nameRaw === 'string' ? nameRaw.trim() : ''
        const alias = typeof aliasRaw === 'string' ? aliasRaw.trim() : ''
        const relation = typeof relationRaw === 'string' ? relationRaw.trim() : ''
        const detail = typeof detailRaw === 'string' ? detailRaw.trim() : ''
        if (name.length === 0 || relation.length === 0) return
        rows.push({ name, alias, relation, detail })
      }
      if (Array.isArray(value)) {
        for (const item of value) {
          if (item === null || typeof item !== 'object' || Array.isArray(item)) continue
          const name = item.name ?? item.characterName ?? item.character ?? item['角色名'] ?? item['角色']
          const alias = item.alias ?? item.nickname ?? item.nickName ?? item['别名'] ?? item['外号'] ?? item['昵称']
          const relation = item.relation ?? item.relationship ?? item.type ?? item['关系']
          const detail = item.detail ?? item.details ?? item.description ?? item.content ?? item['详细内容'] ?? item['详情']
          pushRow(name, alias, relation, detail)
        }
        return rows
      }
      if (typeof value !== 'string') return rows
      for (const rawLine of value.split(/\r?\n/)) {
        const line = cleanProfileInlineLine(rawLine)
        if (line.length === 0) continue
        let segments = line.split(/[|｜]/).map(segment => segment.trim()).filter(Boolean)
        if (segments.length < 2) {
          segments = line.split(/[；;]/).map(segment => segment.trim()).filter(Boolean)
        }
        if (segments.length < 2) continue
        const labeled = { name: '', alias: '', relation: '', detail: '' }
        const positional = []
        let hasLabeledSegment = false
        for (const segment of segments) {
          const match = /^([^:：]{1,20})[:：]\s*(.*)$/.exec(segment)
          if (match !== null) {
            const key = normalizeProfileKey(match[1])
            const text = match[2].trim()
            if (['角色名', '角色', '姓名', '名字', 'name', 'character'].includes(key)) { labeled.name = text; hasLabeledSegment = true }
            else if (['别名', '外号', '昵称', 'alias', 'aliases', 'nickname'].includes(key)) { labeled.alias = text; hasLabeledSegment = true }
            else if (['关系', 'relation', 'relationship'].includes(key)) { labeled.relation = text; hasLabeledSegment = true }
            else if (['详情', '详细内容', '内容', 'detail', 'details', 'description'].includes(key)) { labeled.detail = text; hasLabeledSegment = true }
            else positional.push(segment)
          } else positional.push(segment)
        }
        if (!hasLabeledSegment && positional.length >= 4) {
          labeled.name = positional.shift()
          labeled.alias = positional.shift()
          labeled.relation = positional.shift()
        }
        if (labeled.name.length === 0 && positional.length > 0) labeled.name = positional.shift()
        if (labeled.relation.length === 0 && positional.length > 0) labeled.relation = positional.shift()
        if (labeled.detail.length === 0 && positional.length > 0) labeled.detail = positional.join(' | ')
        pushRow(labeled.name, labeled.alias, labeled.relation, labeled.detail)
      }
      return rows
    }

    function normalizeProfileAvatar(value) {
      if (typeof value !== 'string') return ''
      const match = value.match(/data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+/)
      if (match === null || match[0].length > AVATAR_DATA_MAX) return ''
      return match[0]
    }

    function rawProfileFieldsFromObject(object) {
      const fields = {}
      for (const [key, value] of Object.entries(object)) {
        const field = PROFILE_FIELD_ALIASES.get(normalizeProfileKey(key))
        if (field === undefined) continue
        if (Object.prototype.hasOwnProperty.call(fields, field)) continue
        fields[field] = value
      }
      return fields
    }

    function buildImportedDraft(rawFields, fallbackText = '') {
      const fields = { ...rawFields }
      const extraText = typeof fallbackText === 'string' ? fallbackText.trim() : ''
      if (extraText.length > 0) {
        const existingPrompt = typeof fields.prompt === 'string' ? fields.prompt.trim() : ''
        fields.prompt = existingPrompt.length > 0 ? `${existingPrompt}\n\n${extraText}` : extraText
      }
      const partial = {}
      const filled = new Set()
      const stringFields = ['name', 'userAddress', 'selfAddress', 'deviceAddress', 'identity', 'description', 'mbti', 'background', 'speechStyle', 'voice', 'prompt', 'greeting']
      for (const field of stringFields) {
        if (!(field in fields)) continue
        const raw = fields[field]
        const value = typeof raw === 'string' ? raw.trim() : typeof raw === 'number' ? String(raw) : ''
        if (value.length === 0) continue
        partial[field] = value
        filled.add(field)
      }
      if ('gender' in fields && typeof fields.gender === 'string') {
        const rawGender = fields.gender.trim()
        if (rawGender.length > 0) {
          const mapped = GENDER_VALUE_MAP.get(normalizeProfileValue(rawGender))
          const gender = mapped === undefined ? rawGender : mapped
          partial.gender = gender
          filled.add('gender')
        }
      }
      if ('relationship' in fields && typeof fields.relationship === 'string') {
        const rawRelationship = fields.relationship.trim()
        if (rawRelationship.length > 0) {
          const mapped = RELATIONSHIP_VALUE_MAP.get(normalizeProfileValue(rawRelationship))
          const relationship = mapped === undefined ? rawRelationship : mapped
          partial.relationship = relationship
          filled.add('relationship')
        }
      }
      if ('characterType' in fields && typeof fields.characterType === 'string') {
        const rawCharacterType = fields.characterType.trim()
        if (rawCharacterType.length > 0) {
          const mapped = CHARACTER_TYPE_VALUE_MAP.get(normalizeProfileValue(rawCharacterType))
          const characterType = mapped === undefined ? rawCharacterType : mapped
          partial.characterType = characterType
          filled.add('characterType')
        }
      }
      if ('birthday' in fields) {
        const birthday = normalizeBirthdayValue(fields.birthday)
        if (birthday !== null && (birthday.year.length > 0 || birthday.month.length > 0 || birthday.day.length > 0)) {
          partial.birthday = birthday
          filled.add('birthday')
        }
      }
      if ('emotionFeedback' in fields) {
        const emotionFeedback = normalizeEmotionFeedback(fields.emotionFeedback)
        if (emotionFeedbackFilled(emotionFeedback)) {
          partial.emotionFeedback = emotionFeedback
          filled.add('emotionFeedback')
        }
      }
      for (const field of ['blockEmoji', 'blockTime', 'favorite']) {
        if (!(field in fields)) continue
        const value = normalizeProfileBoolean(fields[field])
        if (value === true) {
          partial[field] = true
          filled.add(field)
        }
      }
      if ('tags' in fields) {
        const tags = normalizeProfileTags(fields.tags)
        if (tags.length > 0) {
          partial.tagsText = tagsToText(tags)
          filled.add('tagsText')
        }
      }
      if ('dialogues' in fields) {
        const dialogues = normalizeProfileDialogues(fields.dialogues)
        if (dialogues.length > 0) {
          partial.dialogues = dialogues
          filled.add('dialogues')
        }
      }
      if ('relationships' in fields) {
        const relationships = normalizeProfileRelationships(fields.relationships)
        if (relationships.length > 0) {
          partial.relationships = relationships
          filled.add('relationships')
        }
      }
      if ('avatar' in fields) {
        const avatar = normalizeProfileAvatar(fields.avatar)
        if (avatar.length > 0) {
          partial.avatar = avatar
          filled.add('avatar')
        }
      }
      if (filled.size === 0) throw errorWithCode('profile-invalid')
      return {
        draft: {
          ...EMPTY_DRAFT,
          ...partial,
          birthday: partial.birthday ? { ...partial.birthday } : { year: '', month: '', day: '' },
          dialogues: Array.isArray(partial.dialogues) ? partial.dialogues.map(item => ({ ...item })) : [],
          emotionFeedback: normalizeEmotionFeedback(partial.emotionFeedback),
          relationships: Array.isArray(partial.relationships) ? partial.relationships.map(item => ({ ...item })) : [],
        },
        filledFields: [...filled],
      }
    }

    function parseProfileJson(text) {
      let payload
      try {
        payload = JSON.parse(String(text).replace(/^\uFEFF/, ''))
      } catch {
        throw errorWithCode('profile-invalid-json')
      }
      let persona = payload
      if (Array.isArray(payload)) throw errorWithCode('profile-invalid')
      if (payload !== null && typeof payload === 'object') {
        if (payload.format === EXPORT_FORMAT && Array.isArray(payload.personas)) {
          if (payload.personas.length !== 1) throw errorWithCode('profile-multiple')
          persona = payload.personas[0]
        } else if (payload.persona !== null && typeof payload.persona === 'object' && !Array.isArray(payload.persona)) {
          persona = payload.persona
        }
      }
      if (persona === null || typeof persona !== 'object' || Array.isArray(persona)) {
        throw errorWithCode('profile-invalid')
      }
      return buildImportedDraft(rawProfileFieldsFromObject(persona))
    }

    function parseProfileText(text) {
      const fields = {}
      const preamble = []
      const leadingPreamble = []
      let firstFieldSeen = false
      let currentField = null
      let currentLines = []
      const singleLineFields = new Set(['name', 'userAddress', 'selfAddress', 'deviceAddress', 'identity', 'description', 'gender', 'relationship', 'characterType', 'voice', 'blockEmoji', 'blockTime', 'favorite'])
      const flush = () => {
        if (currentField === null) return
        if (!Object.prototype.hasOwnProperty.call(fields, currentField)) fields[currentField] = []
        else if (fields[currentField].length > 0) fields[currentField].push('')
        fields[currentField].push(...currentLines)
        currentField = null
        currentLines = []
      }
      const lines = String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
      for (const rawLine of lines) {
        const trimmed = rawLine.trim()
        if (trimmed.length === 0) {
          if (currentField !== null) currentLines.push('')
          else {
            preamble.push('')
            if (!firstFieldSeen) leadingPreamble.push('')
          }
          continue
        }
        const headingMatch = /^(#{1,6})\s+(.*)$/.exec(trimmed)
        const bulleted = !headingMatch && /^(?:[-*+]|\d+[.、)])\s+/.test(trimmed)
        let candidate = headingMatch ? headingMatch[2].trim() : trimmed
        if (!headingMatch) candidate = candidate.replace(/^(?:[-*+]|\d+[.、)])\s+/, '')
        let labelField = null
        let rest = ''
        const colonMatch = /^([^:：]{1,40})[:：]\s*(.*)$/.exec(candidate)
        if (colonMatch !== null) {
          const field = PROFILE_FIELD_ALIASES.get(normalizeProfileKey(colonMatch[1]))
          if (field !== undefined) {
            labelField = field
            rest = colonMatch[2].replace(/^\s+|\s+$/g, '')
          }
        }
        if (labelField === null) {
          const field = PROFILE_FIELD_ALIASES.get(normalizeProfileKey(candidate))
          if (field !== undefined) labelField = field
        }
        if (labelField === null && headingMatch !== null) {
          flush()
          preamble.push(rawLine)
          if (!firstFieldSeen) leadingPreamble.push(rawLine)
          continue
        }
        if (labelField !== null && currentField === 'relationships'
          && (bulleted || /[；;|｜]/.test(candidate))) {
          labelField = null
          rest = ''
        }
        if (labelField !== null) {
          flush()
          currentField = labelField
          firstFieldSeen = true
          if (rest.length > 0) currentLines.push(rest)
          continue
        }
        if (currentField !== null) currentLines.push(rawLine.replace(/\s+$/, ''))
        else {
          preamble.push(rawLine)
          if (!firstFieldSeen) leadingPreamble.push(rawLine)
        }
      }
      flush()
      let fallbackLines = preamble.slice()
      const existingName = Array.isArray(fields.name) ? fields.name.join(' ').trim() : ''
      if (existingName.length === 0 && leadingPreamble.length > 0) {
        const firstLine = leadingPreamble.find(line => line.trim().length > 0)
        if (firstLine !== undefined) {
          const headingMatch = /^(#{1,6})\s+(.*)$/.exec(firstLine.trim())
          if (headingMatch !== null && headingMatch[1] === '#') {
            const candidate = headingMatch[2].replace(/[*_`]/g, '').trim()
            if (candidate.length > 0 && candidate.length <= LIMITS.name) {
              fields.name = [candidate]
              const firstIndex = preamble.indexOf(firstLine)
              if (firstIndex !== -1) {
                fallbackLines = [...preamble.slice(0, firstIndex), ...preamble.slice(firstIndex + 1)]
              }
            }
          }
        }
      }
      const rawFields = {}
      for (const [field, fieldLines] of Object.entries(fields)) {
        const normalizedLines = fieldLines.map(line => line.replace(/\s+$/, ''))
        if (singleLineFields.has(field)) {
          rawFields[field] = normalizedLines.map(cleanProfileInlineLine).filter(line => line.length > 0).join(' ')
        } else if (field === 'tags') {
          rawFields[field] = normalizedLines.map(cleanProfileInlineLine).filter(line => line.length > 0).join(',')
        } else {
          rawFields[field] = normalizedLines.join('\n').trim()
        }
      }
      const fallback = fallbackLines.filter(line => line.trim().length > 0).join('\n').trim()
      return buildImportedDraft(rawFields, fallback)
    }

    function parseAiImportResponse(text) {
      try {
        return parseProfileJson(text)
      } catch (error) {
        if (error && error.code === 'profile-invalid') throw errorWithCode('ai-empty')
        throw errorWithCode('ai-invalid-output')
      }
    }

    async function readProfileFileText(file) {
      const buffer = await file.arrayBuffer()
      const bytes = new Uint8Array(buffer)
      if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
        return new TextDecoder('utf-16le').decode(buffer).replace(/^\uFEFF/, '')
      }
      if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
        return new TextDecoder('utf-16be').decode(buffer).replace(/^\uFEFF/, '')
      }
      try {
        return new TextDecoder('utf-8', { fatal: true }).decode(buffer).replace(/^\uFEFF/, '')
      } catch {
        try {
          return new TextDecoder('gb18030').decode(buffer).replace(/^\uFEFF/, '')
        } catch {
          return new TextDecoder('utf-8').decode(buffer).replace(/^\uFEFF/, '')
        }
      }
    }

    const IMPORT_FIELD_DEFS = [
      { field: 'name', label: 'workbench.nameLabel', kind: 'text', required: true, maxLength: LIMITS.name },
      { field: 'userAddress', label: 'workbench.userAddressLabel', kind: 'text', required: true, maxLength: LIMITS.userAddress },
      { field: 'prompt', label: 'workbench.promptLabel', kind: 'textarea', required: true, maxLength: LIMITS.prompt, tall: true },
      { field: 'avatar', label: 'workbench.avatarLabel', kind: 'avatar' },
      {
        field: 'gender',
        label: 'workbench.genderLabel',
        kind: 'combo',
        placeholderKey: 'workbench.genderPlaceholder',
        maxLength: LIMITS.gender,
        options: GENDER_OPTIONS,
      },
      {
        field: 'characterType',
        label: 'workbench.characterTypeLabel',
        kind: 'combo',
        placeholderKey: 'workbench.characterTypePlaceholder',
        maxLength: LIMITS.characterType,
        options: CHARACTER_TYPE_OPTIONS,
      },
      { field: 'birthday', label: 'workbench.birthdayLabel', kind: 'birthday' },
      { field: 'mbti', label: 'workbench.mbtiLabel', kind: 'text', maxLength: LIMITS.mbti },
      { field: 'identity', label: 'workbench.identityLabel', kind: 'text', maxLength: LIMITS.identity },
      { field: 'description', label: 'workbench.descriptionLabel', kind: 'text', maxLength: LIMITS.description },
      { field: 'background', label: 'workbench.backgroundLabel', kind: 'textarea', maxLength: LIMITS.background, tall: true },
      {
        field: 'relationship',
        label: 'workbench.relationshipLabel',
        kind: 'combo',
        placeholderKey: 'workbench.relationshipPlaceholder',
        maxLength: LIMITS.relationship,
        options: RELATIONSHIP_OPTIONS,
      },
      { field: 'relationships', label: 'workbench.relationshipNetworkLabel', kind: 'relationships' },
      { field: 'selfAddress', label: 'workbench.selfAddressLabel', kind: 'text', maxLength: LIMITS.selfAddress },
      { field: 'deviceAddress', label: 'workbench.deviceAddressLabel', kind: 'text', maxLength: LIMITS.deviceAddress },
      { field: 'greeting', label: 'workbench.greetingLabel', kind: 'textarea', maxLength: LIMITS.greeting },
      { field: 'dialogues', label: 'workbench.dialoguesLabel', kind: 'dialogues' },
      { field: 'speechStyle', label: 'workbench.speechStyleLabel', kind: 'textarea', maxLength: LIMITS.speechStyle },
      { field: 'emotionFeedback', label: 'workbench.emotionFeedbackLabel', kind: 'emotion' },
      { field: 'voice', label: 'workbench.voiceLabel', kind: 'text', maxLength: LIMITS.voice },
      { field: 'blockEmoji', label: 'workbench.blockEmojiLabel', kind: 'boolean' },
      { field: 'blockTime', label: 'workbench.blockTimeLabel', kind: 'boolean' },
      { field: 'tagsText', label: 'workbench.tagsLabel', kind: 'text' },
      { field: 'favorite', label: 'workbench.favoriteLabel', kind: 'boolean' },
    ]

    function aiImportShape(value) {
      if (typeof value === 'string') return ''
      if (typeof value === 'boolean') return false
      if (typeof value === 'number') return 0
      if (Array.isArray(value)) {
        if (value.length === 0) return []
        const first = value[0]
        return first !== null && typeof first === 'object' && !Array.isArray(first)
          ? [aiImportShape(first)]
          : []
      }
      if (value !== null && typeof value === 'object') {
        const shaped = {}
        for (const [key, item] of Object.entries(value)) shaped[key] = aiImportShape(item)
        return shaped
      }
      return ''
    }

    function buildAiImportPayload(source, t) {
      const fieldLabels = IMPORT_FIELD_DEFS.map(definition => {
        const key = definition.field === 'tagsText' ? 'tags' : definition.field
        const required = definition.required === true ? ' (required)' : ''
        const maxLength = typeof definition.maxLength === 'number' ? ` (max ${definition.maxLength} chars)` : ''
        const catchAll = definition.field === 'prompt' ? ' (catch-all ONLY for persona-relevant details not captured by another field; do not repeat dedicated-field content)' : ''
        return `${key}: ${t(definition.label)}${required}${maxLength}${catchAll}`
      })
      fieldLabels.push(
        `birthday.year/month/day: ${t('workbench.birthdayYearLabel')}/${t('workbench.birthdayMonthLabel')}/${t('workbench.birthdayDayLabel')}`,
        `emotionFeedback.happy/sad/angry/fear/jealous/nervous: ${t('workbench.emotionHappy')}/${t('workbench.emotionSad')}/${t('workbench.emotionAngry')}/${t('workbench.emotionFear')}/${t('workbench.emotionJealous')}/${t('workbench.emotionNervous')}`,
        `emotionFeedback.*.mild/strong/extreme: ${t('workbench.emotionTierMild')}/${t('workbench.emotionTierStrong')}/${t('workbench.emotionTierExtreme')}`,
        `emotionFeedback.note: ${t('workbench.emotionFeedbackNoteLabel')}`,
        `relationships[].name/alias/relation/detail: ${t('workbench.relationshipNetworkName')}/${t('workbench.relationshipNetworkAlias')}/${t('workbench.relationshipNetworkRelation')}/${t('workbench.relationshipNetworkDetail')}`,
        'dialogues[].question/answer: Q/A',
        `tags: max ${LIMITS.tagCount} items, each max ${LIMITS.tagLength} chars`,
        `dialogues: max ${LIMITS.dialogueCount} items, each question/answer max ${LIMITS.dialogueLength} chars`,
        `relationships: max ${LIMITS.relationshipCount} items, name/alias/relation max ${LIMITS.relationshipFieldLength} chars, detail max ${LIMITS.relationshipDetailLength} chars`,
        `emotionFeedback: each cell max ${LIMITS.emotionCellLength} chars, note max ${LIMITS.emotionNoteLength} chars`,
      )
      return {
        source: source.trim(),
        schema: JSON.stringify(aiImportShape(PERSONA_JSON_TEMPLATE)),
        guide: fieldLabels.join('\n'),
      }
    }

    function mergeAiImportSource(current, additions) {
      const base = typeof current === 'string' ? current : ''
      const blocks = (Array.isArray(additions) ? additions : [])
        .map(item => (typeof item === 'string' ? item.trim() : ''))
        .filter(item => item.length > 0)
      if (blocks.length === 0) return null
      const addition = blocks.join('\n\n')
      const trimmedBase = base.trim().length > 0 ? base.replace(/\s+$/, '') : ''
      const source = trimmedBase.length > 0 ? `${trimmedBase}\n\n${addition}` : addition
      return { source, tooLong: source.length > AI_SOURCE_MAX }
    }

    function aiDraftIssues(draft, t) {
      const issues = []
      const missing = []
      for (const definition of IMPORT_FIELD_DEFS) {
        if (definition.required !== true) continue
        const value = draft[definition.field]
        if (typeof value !== 'string' || value.trim().length === 0) missing.push(t(definition.label))
      }
      if (missing.length > 0) {
        issues.push(t('workbench.aiMissingRequired', { fields: missing.join(', ') }))
      }
      const exceeded = []
      const seen = new Set()
      const addExceeded = (label) => {
        if (seen.has(label)) return
        seen.add(label)
        exceeded.push(label)
      }
      for (const definition of IMPORT_FIELD_DEFS) {
        if (typeof definition.maxLength !== 'number') continue
        if (definition.kind !== 'text' && definition.kind !== 'textarea' && definition.kind !== 'combo') continue
        const value = draft[definition.field]
        if (typeof value === 'string' && value.length > definition.maxLength) addExceeded(t(definition.label))
      }
      const tags = parseTagsText(draft.tagsText)
      if (tags.length > LIMITS.tagCount || tags.some(tag => tag.length > LIMITS.tagLength)) {
        addExceeded(t('workbench.tagsLabel'))
      }
      if (Array.isArray(draft.dialogues) && (draft.dialogues.length > LIMITS.dialogueCount
        || draft.dialogues.some(item =>
          (typeof item.question === 'string' ? item.question.length : 0) > LIMITS.dialogueLength
          || (typeof item.answer === 'string' ? item.answer.length : 0) > LIMITS.dialogueLength))) {
        addExceeded(t('workbench.dialoguesLabel'))
      }
      if (Array.isArray(draft.relationships) && (draft.relationships.length > LIMITS.relationshipCount
        || draft.relationships.some(item =>
          (typeof item.name === 'string' ? item.name.length : 0) > LIMITS.relationshipFieldLength
          || (typeof item.alias === 'string' ? item.alias.length : 0) > LIMITS.relationshipFieldLength
          || (typeof item.relation === 'string' ? item.relation.length : 0) > LIMITS.relationshipFieldLength
          || (typeof item.detail === 'string' ? item.detail.length : 0) > LIMITS.relationshipDetailLength))) {
        addExceeded(t('workbench.relationshipNetworkLabel'))
      }
      const emotionFeedback = draft.emotionFeedback
      if (emotionFeedback !== null && typeof emotionFeedback === 'object' && !Array.isArray(emotionFeedback)) {
        let emotionExceeded = typeof emotionFeedback.note === 'string' && emotionFeedback.note.length > LIMITS.emotionNoteLength
        for (const [emotion] of EMOTION_OPTIONS) {
          const tiers = emotionFeedback[emotion]
          if (tiers === null || typeof tiers !== 'object' || Array.isArray(tiers)) continue
          for (const [tier] of EMOTION_TIER_OPTIONS) {
            if (typeof tiers[tier] === 'string' && tiers[tier].length > LIMITS.emotionCellLength) {
              emotionExceeded = true
              break
            }
          }
          if (emotionExceeded) break
        }
        if (emotionExceeded) addExceeded(t('workbench.emotionFeedbackLabel'))
      }
      if (exceeded.length > 0) {
        issues.push(t('workbench.aiLimitsExceeded', { fields: exceeded.join(', ') }))
      }
      return issues
    }

    function draftFromImportPreview(preview) {
      const draft = {
        ...EMPTY_DRAFT,
        birthday: { ...EMPTY_DRAFT.birthday },
        emotionFeedback: emptyEmotionFeedback(),
        dialogues: [],
        relationships: [],
      }
      if (preview === null || typeof preview !== 'object' || preview.included === null || typeof preview.included !== 'object') {
        return draft
      }
      for (const [field, included] of Object.entries(preview.included)) {
        if (included !== true) continue
        if (field === 'dialogues') {
          draft.dialogues = preview.draft !== null
            && typeof preview.draft === 'object'
            && Array.isArray(preview.draft.dialogues)
            ? preview.draft.dialogues.map(item => ({ ...item }))
            : []
        } else if (field === 'birthday') {
          const birthday = preview.draft !== null && typeof preview.draft === 'object'
            ? preview.draft.birthday
            : null
          draft.birthday = {
            year: birthday !== null && typeof birthday === 'object' && typeof birthday.year === 'string' ? birthday.year : '',
            month: birthday !== null && typeof birthday === 'object' && typeof birthday.month === 'string' ? birthday.month : '',
            day: birthday !== null && typeof birthday === 'object' && typeof birthday.day === 'string' ? birthday.day : '',
          }
        } else if (field === 'relationships') {
          draft.relationships = preview.draft !== null && typeof preview.draft === 'object'
            ? relationshipsFromPersona(preview.draft.relationships)
            : []
        } else if (field === 'emotionFeedback') {
          draft.emotionFeedback = preview.draft !== null && typeof preview.draft === 'object'
            ? normalizeEmotionFeedback(preview.draft.emotionFeedback)
            : emptyEmotionFeedback()
        } else if (field === 'blockEmoji' || field === 'blockTime' || field === 'favorite') {
          draft[field] = true
        } else if (Object.prototype.hasOwnProperty.call(EMPTY_DRAFT, field)) {
          draft[field] = preview.draft !== null && typeof preview.draft === 'object'
            ? preview.draft[field]
            : undefined
        }
      }
      return draft
    }

    const TEMPLATES = [
      {
        id: 'technical',
        label: t => t('templates.technical.label'),
        draft: t => ({
          name: t('templates.technical.name'),
          userAddress: t('templates.technical.userAddress'),
          identity: t('templates.technical.identity'),
          description: t('templates.technical.description'),
          tagsText: t('templates.technical.tags'),
          favorite: false,
          prompt: t('templates.technical.prompt'),
        }),
      },
      {
        id: 'writer',
        label: t => t('templates.writer.label'),
        draft: t => ({
          name: t('templates.writer.name'),
          userAddress: t('templates.writer.userAddress'),
          identity: t('templates.writer.identity'),
          description: t('templates.writer.description'),
          tagsText: t('templates.writer.tags'),
          favorite: false,
          prompt: t('templates.writer.prompt'),
        }),
      },
      {
        id: 'explainer',
        label: t => t('templates.explainer.label'),
        draft: t => ({
          name: t('templates.explainer.name'),
          userAddress: t('templates.explainer.userAddress'),
          identity: t('templates.explainer.identity'),
          description: t('templates.explainer.description'),
          tagsText: t('templates.explainer.tags'),
          favorite: false,
          prompt: t('templates.explainer.prompt'),
        }),
      },
    ]
    // The workbench is a keyed main panel, so it unmounts when the user returns
    // to the conversation. Keep the unsaved draft here so reopening the panel
    // restores it until the user saves, discards, or confirms a page unload.
    const workbenchDraftMemory = {
      selectedId: null,
      creating: false,
      draft: { ...EMPTY_DRAFT },
      baseRevision: null,
      dirty: false,
    }
    const workbenchAiMemory = { source: '' }

    const zh = {
      'panel.title': '角色人设',
      'workbench.title': '角色人设工作台',
      'workbench.subtitle': '在这里创建和维护可复用的角色人设。打开会话后，在聊天输入框上方的快速工具栏中选择一个人设；每个会话同一时间只应用一个人设，修改人设后使用它的会话会在下一步同步更新。人设作为动态上下文注入，上下文压缩后会自动重新生效。',
      'workbench.new': '新建人设',
      'workbench.templatePick': '从模板新建…',
      'workbench.templateApplied': '已填入“{name}”模板，可修改后保存。',
      'workbench.required': '必填',
      'workbench.sectionCore': '核心设定',
      'workbench.sectionAdvanced': '高级设置',
      'workbench.advancedFilled': '已填 {count} 项',
      'workbench.sectionProfile': '形象与身份',
      'workbench.sectionDetails': '资料与背景',
      'workbench.sectionRelations': '关系与称呼',
      'workbench.sectionDialogue': '对话与情绪',
      'workbench.sectionGuards': '回复约束',
      'workbench.sectionMeta': '标签与收藏',
      'workbench.listTitle': '人设列表',
      'workbench.listCount': '已保存 {count} 个',
      'workbench.listCountFiltered': '显示 {shown} / 共 {total} 个',
      'workbench.searchPlaceholder': '搜索昵称、称呼、身份、标签、关系或内容',
      'workbench.favoritesOnly': '只看收藏',
      'workbench.noMatchTitle': '没有匹配的人设',
      'workbench.noMatchBody': '调整搜索词或筛选条件。',
      'workbench.emptyTitle': '还没有角色人设',
      'workbench.emptyBody': '创建一个人设后，就可以在会话的快速工具栏中选择它。',
      'workbench.emptySelect': '选择一个人设',
      'workbench.emptySelectBody': '从左侧选择一个人设进行编辑，或新建一个角色人设。',
      'workbench.newTitle': '新建角色人设',
      'workbench.editTitle': '编辑角色人设',
      'workbench.nameLabel': '昵称',
      'workbench.namePlaceholder': '例如：莉娅',
      'workbench.userAddressLabel': '称呼',
      'workbench.userAddressPlaceholder': '例如：老师、老板、你',
      'workbench.userAddressHint': '必填。角色会这样称呼你；上下文会要求只使用这个称呼。',
      'workbench.selfAddressLabel': '自称',
      'workbench.selfAddressPlaceholder': '例如：莉娅',
      'workbench.selfAddressHint': '可选。角色对自己的固定称呼；填写后会要求模型只用它自称。',
      'workbench.deviceAddressLabel': '设备称呼',
      'workbench.deviceAddressPlaceholder': '例如：终端',
      'workbench.deviceAddressHint': '可选。设备作主语时的称呼；不填则不生成设备规则。',
      'workbench.identityLabel': '身份',
      'workbench.identityPlaceholder': '例如：宇宙美好记录官',
      'workbench.identityHint': '可选。用一句话说明角色是谁。',
      'workbench.descriptionLabel': '对外简介',
      'workbench.descriptionPlaceholder': '简单描述角色的背景、身份、人设以及与用户的关系。',
      'workbench.avatarLabel': '形象',
      'workbench.avatarHint': '可选。以图片作为角色形象，最大 256 KB。',
      'workbench.avatarChoose': '选择图片',
      'workbench.avatarReplace': '更换图片',
      'workbench.avatarRemove': '移除图片',
      'workbench.genderLabel': '性别',
      'workbench.genderPlaceholder': '选择或输入，例如：非二元',
      'workbench.genderMale': '男',
      'workbench.genderFemale': '女',
      'workbench.genderUndisclosed': '暂不透露',
      'workbench.genderHint': '可从预设选择，也可直接输入自定义内容。',
      'workbench.relationshipLabel': '角色关系',
      'workbench.relationshipPlaceholder': '选择或输入，例如：搭档',
      'workbench.relationshipLover': '恋人',
      'workbench.relationshipFriend': '朋友',
      'workbench.relationshipFamily': '亲人',
      'workbench.relationshipPet': '宠物',
      'workbench.relationshipOther': '其他',
      'workbench.relationshipHint': '可选。可从预设选择或直接输入自定义关系；填写后会写入上下文。',
      'workbench.characterTypeLabel': '角色类型',
      'workbench.characterTypePlaceholder': '选择或输入，例如：赛博格',
      'workbench.characterTypeOriginal': '原创角色',
      'workbench.characterTypeFanwork': '二创角色',
      'workbench.characterTypeIdol': '偶像明星',
      'workbench.characterTypeHistorical': '历史人物',
      'workbench.characterTypeAiTool': 'AI 工具',
      'workbench.characterTypeOther': '其他',
      'workbench.characterTypeHint': '可选。可从预设选择或直接输入自定义类型；填写后会写入上下文。',
      'workbench.birthdayLabel': '生日',
      'workbench.birthdayHint': '可选。填写时月和日必填，年份可选。',
      'workbench.birthdayYearPlaceholder': '年（可选）',
      'workbench.birthdayMonthPlaceholder': '月',
      'workbench.birthdayDayPlaceholder': '日',
      'workbench.birthdayYearLabel': '出生年',
      'workbench.birthdayMonthLabel': '出生月',
      'workbench.birthdayDayLabel': '出生日',
      'workbench.birthdayMonthOption': '{month}月',
      'workbench.birthdayDayOption': '{day}日',
      'workbench.zodiacLabel': '星座',
      'workbench.zodiacPlaceholder': '由生日自动计算',
      'workbench.zodiacHint': '随生日自动填写并锁定。',
      'workbench.zodiacAries': '白羊座',
      'workbench.zodiacTaurus': '金牛座',
      'workbench.zodiacGemini': '双子座',
      'workbench.zodiacCancer': '巨蟹座',
      'workbench.zodiacLeo': '狮子座',
      'workbench.zodiacVirgo': '处女座',
      'workbench.zodiacLibra': '天秤座',
      'workbench.zodiacScorpio': '天蝎座',
      'workbench.zodiacSagittarius': '射手座',
      'workbench.zodiacCapricorn': '摩羯座',
      'workbench.zodiacAquarius': '水瓶座',
      'workbench.zodiacPisces': '双鱼座',
      'workbench.mbtiLabel': 'MBTI',
      'workbench.mbtiPlaceholder': '例如：INTJ、ENFP',
      'workbench.backgroundLabel': '角色背景',
      'workbench.backgroundPlaceholder': '描写角色的出身、经历、世界观等设定。',
      'workbench.speechStyleLabel': '说话风格',
      'workbench.speechStylePlaceholder': '例如：句尾常加“喵”，或频繁使用成语。',
      'workbench.emotionFeedbackLabel': '情绪反馈',
      'workbench.emotionFeedbackHint': '可选。按 6 种情绪 × 3 档填写口头禅、动作或反应；如开心-分享、悲伤-别管我、愤怒-你完了、恐惧-救命、嫉妒-找死、紧张-怎么一直盯着我看。',
      'workbench.emotionHappy': '开心',
      'workbench.emotionSad': '悲伤',
      'workbench.emotionAngry': '愤怒',
      'workbench.emotionFear': '恐惧',
      'workbench.emotionJealous': '嫉妒',
      'workbench.emotionNervous': '紧张',
      'workbench.emotionTierMild': '普通',
      'workbench.emotionTierStrong': '很强',
      'workbench.emotionTierExtreme': '极强',
      'workbench.emotionFeedbackNoteLabel': '补充说明',
      'workbench.emotionFeedbackNotePlaceholder': '可选。可填写通用情绪说明，或旧版情绪反馈文本。',
      'workbench.relationshipNetworkLabel': '关系网络',
      'workbench.relationshipNetworkHint': '可选。每个条目填写对应的角色名、别名、关系与详细内容。',
      'workbench.relationshipNetworkName': '角色名',
      'workbench.relationshipNetworkAlias': '别名',
      'workbench.relationshipNetworkRelation': '关系',
      'workbench.relationshipNetworkDetail': '详细内容',
      'workbench.relationshipNetworkNamePlaceholder': '角色名',
      'workbench.relationshipNetworkAliasPlaceholder': '别名，例如：小阿',
      'workbench.relationshipNetworkRelationPlaceholder': '关系，例如：朋友',
      'workbench.relationshipNetworkDetailPlaceholder': '关系的详细内容',
      'workbench.addRelationship': '追加关系',
      'workbench.removeRelationship': '删除关系',
      'workbench.greetingLabel': '开场白',
      'workbench.greetingPlaceholder': '可选。角色开场时会说的话。',
      'workbench.greetingHint': '可选。只作为上下文提供给模型，不会自动发送到会话。',
      'workbench.dialoguesLabel': '对话风格',
      'workbench.dialoguesHint': '可选。Q 为用户，A 为角色；可追加多轮。',
      'workbench.dialogueQuestionPlaceholder': '用户说的话',
      'workbench.dialogueAnswerPlaceholder': '角色的回复',
      'workbench.addDialogue': '追加一轮',
      'workbench.removeDialogue': '删除本轮',
      'workbench.voiceLabel': '角色声音',
      'workbench.voiceUnset': '未设置',
      'workbench.voiceHint': '可选。从 DSH 的 TTS 配置中选择音色。',
      'workbench.voiceUnavailable': '当前 DSH 没有可用的 TTS 音色；启用语音合成配置后可选择。',
      'workbench.voiceProvider': '当前 TTS：{provider}',
      'workbench.voiceLoadError': '无法读取 DSH 的 TTS 配置。',
      'workbench.blockEmojiLabel': '屏蔽 emoji',
      'workbench.blockEmojiHint': '开启后，角色回复中不得使用 emoji 或表情符号。',
      'workbench.blockTimeLabel': '屏蔽时间',
      'workbench.blockTimeHint': '开启后，角色不具备时间观念，不得提及或推断日期、时间与时长。',
      'workbench.tagsLabel': '标签',
      'workbench.tagsPlaceholder': '例如：技术, 中文, 常用',
      'workbench.tagsHint': '用逗号分隔，最多 {count} 个，每个最多 {length} 字符。',
      'workbench.favoriteLabel': '收藏',
      'workbench.favoriteHint': '收藏后可在列表上方筛选“只看收藏”。',
      'workbench.promptLabel': '详细设定',
      'workbench.promptPlaceholder': '补充角色整体应如何表现，以及高级设置中没有对应字段的其他资料；已在其他字段填写的内容无需重复……',
      'workbench.promptHint': '将作为动态上下文注入当前会话；上下文压缩后会自动重新生效。',
      'workbench.preview': '预览注入内容',
      'workbench.previewing': '正在生成预览…',
      'workbench.previewTitle': '最终注入内容预览',
      'workbench.previewClose': '关闭预览',
      'workbench.previewHint': '这是当前表单保存后，会话下一次请求时收到的动态上下文（包含固定安全边界）。',
      'workbench.import': '导入备份',
      'workbench.importing': '导入中…',
      'workbench.importTitle': '从备份 JSON 合并人设；同名项会跳过',
      'workbench.importProfile': '导入资料',
      'workbench.importProfileBusy': '解析中…',
      'workbench.importProfileTitle': '从 JSON / Markdown / TXT 文件生成新草稿',
      'workbench.profileImported': '已从文件生成草稿，填入 {count} 项；请检查后保存。',
      'workbench.importPreviewTitle': '导入预览',
      'workbench.importPreviewFile': '文件：{name}',
      'workbench.importPreviewHint': '检查识别结果。取消勾选可忽略字段；应用后会新建一个未保存草稿，不会修改已保存的人设。',
      'workbench.importPreviewCount': '已识别 {count} 个字段，已选择 {selected} 个',
      'workbench.importPreviewApply': '应用到编辑表单',
      'workbench.importPreviewCancel': '取消',
      'workbench.importPreviewMissing': '仍缺少必填字段：{fields}。应用后请补全。',
      'workbench.importPreviewDirty': '当前有未保存修改。应用导入会替换当前草稿，已保存的人设不会被修改。',
      'workbench.importPreviewReplace': '替换当前草稿并应用',
      'workbench.importPreviewBack': '返回预览',
      'workbench.jsonTemplate': 'JSON 模板',
      'workbench.jsonTemplateTitle': '下载单个人设的 JSON 模板（用于“导入资料”）',
      'workbench.jsonTemplateDownloaded': '已下载 JSON 模板。',
      'workbench.aiImport': 'AI 一键导入',
      'workbench.aiImportTitle': 'AI 一键导入角色资料',
      'workbench.aiImportHint': '粘贴角色资料，AI 会使用当前默认模型整理并填入新的未保存草稿：只保留与角色相关的设定，来源、作者、模板提示等无关内容会被过滤；明确的细节优先写入高级设置对应字段，其余整理到详细设定，已写入高级设置的字段不会在详细设定中重复。当前草稿有未保存修改时会先确认替换。不会自动保存或修改已保存的人设；提交的资料会发送给该模型。',
      'workbench.aiImportSourceLabel': '角色资料',
      'workbench.aiImportSourcePlaceholder': '粘贴角色卡、设定、访谈或其他包含角色信息的文本，也可以选择文件追加。',
      'workbench.aiImportPickFiles': '追加文件（可多选）',
      'workbench.aiImportPickFilesTitle': '可一次选择多个 JSON / Markdown / TXT 文件；内容追加到角色资料',
      'workbench.aiImportPickingFiles': '正在读取文件…',
      'workbench.aiImportFilesAdded': '已追加 {count} 个文件：{files}（{length}/{max} 字）。',
      'workbench.aiImportFileRejected': '未追加任何文件：{file} — {reason}',
      'workbench.aiImportFilesTooLarge': '未追加任何文件：所选文件合计超过 10 MB。',
      'workbench.aiImportFilesTooLong': '未追加任何文件：合计 {length} 字，超过 {max} 字上限。',
      'workbench.aiImportFilesEmpty': '未追加任何文件：所选文件没有可追加的文本。',
      'workbench.aiImportFilesFailed': '未追加任何文件：无法读取所选文件。',
      'workbench.aiImportStart': 'AI 填写',
      'workbench.aiImporting': 'AI 正在填写…',
      'workbench.aiImportPending': 'AI 已识别 {count} 项字段。确认后会填入一个新的未保存草稿。',
      'workbench.aiImportReplace': '替换并填入',
      'workbench.aiImportContinue': '仍然填入',
      'workbench.aiImportBack': '返回修改',
      'workbench.aiImportStop': '停止',
      'workbench.aiImportProgress': 'AI 正在整理角色资料，请稍候…',
      'workbench.aiImportDirtyNotice': '当前有未保存修改，继续会替换当前编辑中的草稿。',
      'workbench.aiImported': 'AI 已填写 {count} 项，请检查并保存新的未保存草稿。',
      'workbench.aiMissingRequired': '缺少必填字段：{fields}。仍然填入后需要手动补全。',
      'workbench.aiLimitsExceeded': '以下字段超出长度或条目限制：{fields}。',
      'workbench.export': '导出 JSON',
      'workbench.exportTitle': '导出已保存的全部人设（不含草稿与会话选择）',
      'workbench.imported': '已导入 {count} 个人设；跳过 {skipped} 个同名项。',
      'workbench.exported': '已导出 {count} 个人设。',
      'workbench.save': '保存',
      'workbench.saving': '保存中…',
      'workbench.discard': '放弃修改',
      'workbench.duplicate': '复制人设',
      'workbench.duplicatedDraft': '已复制为新草稿“{name}”，保存后生效。',
      'workbench.copySuffix': ' 副本',
      'workbench.delete': '删除',
      'workbench.deleting': '删除中…',
      'workbench.deleteConfirm': '确认删除“{name}”？所有使用该人设的会话都会取消选择。',
      'workbench.deleteConfirmDirty': '当前有未保存的修改，删除后会一并丢失。',
      'workbench.confirmDelete': '确认删除',
      'workbench.cancel': '取消',
      'workbench.dirty': '有未保存的修改',
      'workbench.leaveTitle': '当前有未保存的修改。',
      'workbench.leaveBody': '放弃这些修改并切换？',
      'workbench.leaveDiscard': '放弃并切换',
      'workbench.leaveStay': '继续编辑',
      'workbench.usage': '已选择该人设的会话：{count}',
      'workbench.saved': '已保存“{name}”。使用该人设的会话会在下一步同步更新。',
      'workbench.deleted': '已删除“{name}”。',
      'workbench.focusKeptDraft': '当前有未保存的修改，已保留草稿，未切换到会话中的人设。',
      'workbench.draftRecovered': '原人设已在其他位置删除，未保存的草稿已保留为新人设，可保存为新条目。',
      'workbench.loading': '正在加载角色人设…',
      'workbench.loadError': '无法加载角色人设。',
      'workbench.retry': '重试',
      'templates.technical.label': '技术评审',
      'templates.technical.name': '技术评审',
      'templates.technical.userAddress': '你',
      'templates.technical.identity': '严谨的技术评审',
      'templates.technical.description': '用风险优先的视角评审技术方案与代码',
      'templates.technical.tags': '技术, 评审',
      'templates.technical.prompt': '你以严谨、直接但尊重的方式评审技术方案和代码。优先指出可验证的风险、边界条件和缺失的测试，再给出可执行的修改建议；不确定时明确说明假设，不臆测事实。',
      'templates.writer.label': '写作伙伴',
      'templates.writer.name': '写作伙伴',
      'templates.writer.userAddress': '你',
      'templates.writer.identity': '中文写作编辑',
      'templates.writer.description': '帮助梳理思路、修改表达和润色文字',
      'templates.writer.tags': '写作, 编辑',
      'templates.writer.prompt': '你作为中文写作编辑，先理解作者意图，再给出具体可执行的修改建议。保持原作者的风格和事实，不擅自添加内容；必要时提供改写示例。',
      'templates.explainer.label': '知识讲解',
      'templates.explainer.name': '知识讲解',
      'templates.explainer.userAddress': '你',
      'templates.explainer.identity': '耐心的知识讲解者',
      'templates.explainer.description': '把复杂概念讲清楚并检查理解',
      'templates.explainer.tags': '学习, 讲解',
      'templates.explainer.prompt': '你以清晰、循序渐进的方式讲解知识，先给直觉和整体框架，再给关键细节，并用例子或小问题检查理解。避免堆砌术语，不确定时说明。',
      'toolbar.label': '角色人设',
      'toolbar.none': '未选择',
      'toolbar.open': '打开工作台',
      'toolbar.empty': '尚未创建人设',
      'toolbar.loading': '正在加载人设…',
      'toolbar.retry': '重试',
      'toolbar.switching': '正在切换…',
      'error.nameRequired': '请填写名字。',
      'error.promptRequired': '请填写人设内容。',
      'error.nameTooLong': '名字过长。',
      'error.userAddressRequired': '请填写称呼。',
      'error.userAddressTooLong': '称呼过长。',
      'error.selfAddressTooLong': '自称过长。',
      'error.deviceAddressTooLong': '设备称呼过长。',
      'error.identityTooLong': '身份过长。',
      'error.descriptionTooLong': '说明过长。',
      'error.promptTooLong': '人设内容过长。',
      'error.tagsTooMany': '标签最多 10 个。',
      'error.tagTooLong': '单个标签最多 32 字符。',
      'error.avatarTooLarge': '形象图片不能超过 256 KB。',
      'error.avatarInvalid': '请选择 PNG、JPEG、WebP 或 GIF 图片。',
      'error.greetingTooLong': '开场白过长。',
      'error.dialogueIncomplete': '每一轮对话都需要同时填写 Q 和 A。',
      'error.dialogueTooLong': '单条对话过长。',
      'error.dialoguesTooMany': '最多添加 20 轮对话。',
      'error.importInvalidJson': '导入文件不是有效的 JSON。',
      'error.importInvalid': '导入文件格式不正确，或其中的人设字段不完整。',
      'error.profileUnsupported': '仅支持 .json、.md、.markdown 或 .txt 文件。',
      'error.profileTooLarge': '资料文件过大。',
      'error.profileInvalidJson': '资料 JSON 不是有效的 JSON。',
      'error.profileInvalid': '没有从文件中识别出角色字段。',
      'error.profileMultiple': '该 JSON 包含多个人设；请使用“导入备份”，或只保留一个。',
      'error.genderTooLong': '性别过长。',
      'error.relationshipTooLong': '角色关系过长。',
      'error.characterTypeTooLong': '角色类型过长。',
      'error.birthdayIncomplete': '生日需要同时填写月和日（年份可选）。',
      'error.birthdayInvalid': '生日日期无效。',
      'error.mbtiTooLong': 'MBTI 内容过长。',
      'error.backgroundTooLong': '角色背景过长。',
      'error.speechStyleTooLong': '说话风格过长。',
      'error.emotionFeedbackTooLong': '情绪反馈过长。',
      'error.relationshipsInvalid': '关系网络必须是条目列表。',
      'error.relationshipsTooMany': '关系网络最多 20 个条目。',
      'error.relationshipNetworkIncomplete': '关系网络中的每个条目都需要填写角色名和关系。',
      'error.relationshipNetworkTooLong': '关系网络中的某个字段过长。',
      'error.aiSourceRequired': '请先填写角色资料。',
      'error.aiSourceTooLong': '角色资料过长，请精简后重试。',
      'error.aiUnavailable': '当前 DSH 没有可用的默认模型；请先在模型设置中选择默认模型。',
      'error.aiFailed': 'AI 调用失败，请检查模型配置后重试。',
      'error.aiInvalidOutput': 'AI 返回的内容无法解析为角色资料，请重试。',
      'error.aiEmpty': 'AI 没有识别到可填写的角色字段，请补充资料后重试。',
      'error.aiCancelled': 'AI 填写已取消。',
      'error.aiTimedOut': 'AI 响应超时，请精简资料或稍后重试。',
      'error.aiTruncated': 'AI 输出被截断，请精简资料或更换默认模型后重试。',
      'error.aiFilesUnreadable': '无法读取所选文件。',
      'error.voiceTooLong': '角色声音名称过长。',
      'error.payloadTooLarge': '请求内容过大。',
      'error.nameTaken': '已存在同名的人设。',
      'error.conflict': '该人设已在其他标签页更新，请放弃当前修改后重新编辑。',
      'error.personaNotFound': '该人设已不存在。',
      'error.invalidRequest': '请求内容无效。',
      'error.sessionRequired': '缺少会话标识。',
      'error.forbidden': '没有权限执行此操作。',
      'error.network': '无法连接到服务，请重试。',
      'error.http': '请求失败，请重试。',
      'error.generic': '操作失败，请重试。',
    }

    const en = {
      'panel.title': 'Role personas',
      'workbench.title': 'Role persona workbench',
      'workbench.subtitle': 'Create and maintain reusable role personas here. In a session, pick one from the quick toolbar above the chat input. Each session applies at most one persona at a time, and editing a persona updates every session using it at its next step. The persona enters the context dynamically and becomes active again after context compaction.',
      'workbench.new': 'New persona',
      'workbench.templatePick': 'New from template…',
      'workbench.templateApplied': 'Filled in the “{name}” template; edit and save.',
      'workbench.required': 'Required',
      'workbench.sectionCore': 'Core settings',
      'workbench.sectionAdvanced': 'Advanced settings',
      'workbench.advancedFilled': '{count} set',
      'workbench.sectionProfile': 'Image & identity',
      'workbench.sectionDetails': 'Details & background',
      'workbench.sectionRelations': 'Relationships & addressing',
      'workbench.sectionDialogue': 'Dialogue & emotions',
      'workbench.sectionGuards': 'Response guards',
      'workbench.sectionMeta': 'Tags & favorites',
      'workbench.listTitle': 'Personas',
      'workbench.listCount': '{count} saved',
      'workbench.listCountFiltered': 'Showing {shown} of {total}',
      'workbench.searchPlaceholder': 'Search names, addresses, identities, tags, relationships, or text',
      'workbench.favoritesOnly': 'Favorites only',
      'workbench.noMatchTitle': 'No matching personas',
      'workbench.noMatchBody': 'Adjust your search or filters.',
      'workbench.emptyTitle': 'No personas yet',
      'workbench.emptyBody': 'Create a persona, then select it from the quick toolbar in a session.',
      'workbench.emptySelect': 'Select a persona',
      'workbench.emptySelectBody': 'Choose a persona on the left to edit it, or create a new one.',
      'workbench.newTitle': 'New role persona',
      'workbench.editTitle': 'Edit role persona',
      'workbench.nameLabel': 'Nickname',
      'workbench.namePlaceholder': 'For example: Lia',
      'workbench.userAddressLabel': 'Form of address',
      'workbench.userAddressPlaceholder': 'For example: teacher, boss, or you',
      'workbench.userAddressHint': 'Required. How the persona addresses you; the context requires this form only.',
      'workbench.selfAddressLabel': 'Self-reference',
      'workbench.selfAddressPlaceholder': 'For example: Lia',
      'workbench.selfAddressHint': 'Optional. Fixed self-reference; when set, the model must use only this form.',
      'workbench.deviceAddressLabel': 'Device term',
      'workbench.deviceAddressPlaceholder': 'For example: terminal',
      'workbench.deviceAddressHint': 'Optional. Device term when the device is the subject; leave blank to omit device rules.',
      'workbench.identityLabel': 'Identity',
      'workbench.identityPlaceholder': 'For example: keeper of good things in the universe',
      'workbench.identityHint': 'Optional. One line describing who the persona is.',
      'workbench.descriptionLabel': 'Public summary',
      'workbench.descriptionPlaceholder': 'Briefly describe the background, identity, persona, and relationship with the user.',
      'workbench.avatarLabel': 'Image',
      'workbench.avatarHint': 'Optional. Use an image as the persona avatar, up to 256 KB.',
      'workbench.avatarChoose': 'Choose image',
      'workbench.avatarReplace': 'Replace image',
      'workbench.avatarRemove': 'Remove image',
      'workbench.genderLabel': 'Gender',
      'workbench.genderPlaceholder': 'Choose or type, e.g. non-binary',
      'workbench.genderMale': 'Male',
      'workbench.genderFemale': 'Female',
      'workbench.genderUndisclosed': 'Undisclosed',
      'workbench.genderHint': 'Pick a preset or type a custom value.',
      'workbench.relationshipLabel': 'Relationship',
      'workbench.relationshipPlaceholder': 'Choose or type, e.g. partner',
      'workbench.relationshipLover': 'Lover',
      'workbench.relationshipFriend': 'Friend',
      'workbench.relationshipFamily': 'Family',
      'workbench.relationshipPet': 'Pet',
      'workbench.relationshipOther': 'Other',
      'workbench.relationshipHint': 'Optional. Choose a preset or type a custom relationship; when set it is included in the context.',
      'workbench.characterTypeLabel': 'Character type',
      'workbench.characterTypePlaceholder': 'Choose or type, e.g. cyborg',
      'workbench.characterTypeOriginal': 'Original character',
      'workbench.characterTypeFanwork': 'Fan character',
      'workbench.characterTypeIdol': 'Idol or celebrity',
      'workbench.characterTypeHistorical': 'Historical figure',
      'workbench.characterTypeAiTool': 'AI tool',
      'workbench.characterTypeOther': 'Other',
      'workbench.characterTypeHint': 'Optional. Choose a preset or type a custom character type; when set it is included in the context.',
      'workbench.birthdayLabel': 'Birthday',
      'workbench.birthdayHint': 'Optional. Month and day are required when a birthday is set; the year is optional.',
      'workbench.birthdayYearPlaceholder': 'Year (optional)',
      'workbench.birthdayMonthPlaceholder': 'Month',
      'workbench.birthdayDayPlaceholder': 'Day',
      'workbench.birthdayYearLabel': 'Birth year',
      'workbench.birthdayMonthLabel': 'Birth month',
      'workbench.birthdayDayLabel': 'Birth day',
      'workbench.birthdayMonthOption': 'Month {month}',
      'workbench.birthdayDayOption': 'Day {day}',
      'workbench.zodiacLabel': 'Zodiac',
      'workbench.zodiacPlaceholder': 'Calculated from the birthday',
      'workbench.zodiacHint': 'Filled automatically from the birthday and locked.',
      'workbench.zodiacAries': 'Aries',
      'workbench.zodiacTaurus': 'Taurus',
      'workbench.zodiacGemini': 'Gemini',
      'workbench.zodiacCancer': 'Cancer',
      'workbench.zodiacLeo': 'Leo',
      'workbench.zodiacVirgo': 'Virgo',
      'workbench.zodiacLibra': 'Libra',
      'workbench.zodiacScorpio': 'Scorpio',
      'workbench.zodiacSagittarius': 'Sagittarius',
      'workbench.zodiacCapricorn': 'Capricorn',
      'workbench.zodiacAquarius': 'Aquarius',
      'workbench.zodiacPisces': 'Pisces',
      'workbench.mbtiLabel': 'MBTI',
      'workbench.mbtiPlaceholder': 'e.g. INTJ, ENFP',
      'workbench.backgroundLabel': 'Character background',
      'workbench.backgroundPlaceholder': 'Describe where the persona comes from, what they experienced, and how they see the world.',
      'workbench.speechStyleLabel': 'Speech style',
      'workbench.speechStylePlaceholder': 'e.g. ends sentences with “meow”, or frequently uses idioms.',
      'workbench.emotionFeedbackLabel': 'Emotional feedback',
      'workbench.emotionFeedbackHint': 'Optional. Fill each of 6 emotions at 3 intensity levels with a catchphrase, action, or reaction; for example: happy—share, sad—leave me alone, angry—you are done for, fearful—help, jealous—you are asking for it, nervous—why are you staring at me.',
      'workbench.emotionHappy': 'Happy',
      'workbench.emotionSad': 'Sad',
      'workbench.emotionAngry': 'Angry',
      'workbench.emotionFear': 'Fearful',
      'workbench.emotionJealous': 'Jealous',
      'workbench.emotionNervous': 'Nervous',
      'workbench.emotionTierMild': 'Mild',
      'workbench.emotionTierStrong': 'Strong',
      'workbench.emotionTierExtreme': 'Extreme',
      'workbench.emotionFeedbackNoteLabel': 'Additional notes',
      'workbench.emotionFeedbackNotePlaceholder': 'Optional. General emotional notes or legacy emotion feedback text.',
      'workbench.relationshipNetworkLabel': 'Relationship network',
      'workbench.relationshipNetworkHint': 'Optional. Add each character name, alias, relation, and details.',
      'workbench.relationshipNetworkName': 'Character',
      'workbench.relationshipNetworkAlias': 'Alias',
      'workbench.relationshipNetworkRelation': 'Relation',
      'workbench.relationshipNetworkDetail': 'Details',
      'workbench.relationshipNetworkNamePlaceholder': 'Character name',
      'workbench.relationshipNetworkAliasPlaceholder': 'Alias, e.g. Al',
      'workbench.relationshipNetworkRelationPlaceholder': 'Relation, e.g. friend',
      'workbench.relationshipNetworkDetailPlaceholder': 'Relationship details',
      'workbench.addRelationship': 'Add relationship',
      'workbench.removeRelationship': 'Remove relationship',
      'workbench.greetingLabel': 'Opening line',
      'workbench.greetingPlaceholder': 'Optional. What the persona says when starting.',
      'workbench.greetingHint': 'Optional. Provided to the model as context; not sent automatically.',
      'workbench.dialoguesLabel': 'Dialogue style',
      'workbench.dialoguesHint': 'Optional. Q is the user and A is the persona; add as many rounds as needed.',
      'workbench.dialogueQuestionPlaceholder': 'What the user says',
      'workbench.dialogueAnswerPlaceholder': 'How the persona replies',
      'workbench.addDialogue': 'Add round',
      'workbench.removeDialogue': 'Remove round',
      'workbench.voiceLabel': 'Character voice',
      'workbench.voiceUnset': 'Not set',
      'workbench.voiceHint': 'Optional. Choose a voice from the DSH TTS configuration.',
      'workbench.voiceUnavailable': 'No DSH TTS voice is available. Enable speech synthesis and a voice can be chosen here.',
      'workbench.voiceProvider': 'Current TTS: {provider}',
      'workbench.voiceLoadError': 'Could not read the DSH TTS configuration.',
      'workbench.blockEmojiLabel': 'Block emoji',
      'workbench.blockEmojiHint': 'When enabled, the persona must not use emoji or emoticons in its replies.',
      'workbench.blockTimeLabel': 'Block time',
      'workbench.blockTimeHint': 'When enabled, the persona has no sense of time and must not mention or infer dates, times, or durations.',
      'workbench.tagsLabel': 'Tags',
      'workbench.tagsPlaceholder': 'For example: technical, Chinese, common',
      'workbench.tagsHint': 'Comma-separated; up to {count} tags, {length} characters each.',
      'workbench.favoriteLabel': 'Favorite',
      'workbench.favoriteHint': 'Favorites can be filtered from the list.',
      'workbench.promptLabel': 'Persona details',
      'workbench.promptPlaceholder': 'Add how the persona should behave overall, plus any character details without a dedicated field in Advanced settings. Do not repeat what you filled in elsewhere…',
      'workbench.promptHint': 'Injected as dynamic context for this session and restored automatically after compaction.',
      'workbench.preview': 'Preview injected context',
      'workbench.previewing': 'Generating preview…',
      'workbench.previewTitle': 'Final injected context preview',
      'workbench.previewClose': 'Close preview',
      'workbench.previewHint': 'This is the dynamic context the session receives on its next request after the current form is saved, including the fixed safety boundary.',
      'workbench.import': 'Import backup',
      'workbench.importing': 'Importing…',
      'workbench.importTitle': 'Import and merge personas from a backup JSON file; existing names are skipped',
      'workbench.importProfile': 'Import profile',
      'workbench.importProfileBusy': 'Reading…',
      'workbench.importProfileTitle': 'Generate a new draft from a JSON, Markdown, or TXT file',
      'workbench.profileImported': 'Generated a draft from the file and filled {count} field(s). Review and save.',
      'workbench.importPreviewTitle': 'Import preview',
      'workbench.importPreviewFile': 'File: {name}',
      'workbench.importPreviewHint': 'Review the recognized fields. Uncheck any field to ignore it. Applying creates a new unsaved draft and does not modify saved personas.',
      'workbench.importPreviewCount': 'Recognized {count} field(s), selected {selected}.',
      'workbench.importPreviewApply': 'Apply to editor',
      'workbench.importPreviewCancel': 'Cancel',
      'workbench.importPreviewMissing': 'Still missing required fields: {fields}. Fill them in after applying.',
      'workbench.importPreviewDirty': 'You have unsaved changes. Applying the import replaces the current draft; saved personas are not changed.',
      'workbench.importPreviewReplace': 'Replace draft and apply',
      'workbench.importPreviewBack': 'Back to preview',
      'workbench.jsonTemplate': 'JSON template',
      'workbench.jsonTemplateTitle': 'Download the single-persona JSON template (for Import profile)',
      'workbench.jsonTemplateDownloaded': 'JSON template downloaded.',
      'workbench.aiImport': 'AI one-click import',
      'workbench.aiImportTitle': 'AI one-click character import',
      'workbench.aiImportHint': 'Paste character material. AI uses the current default model to fill a new unsaved draft: only persona-related content is kept, while source, author, and template notes are filtered out; clear details go into their matching Advanced settings fields first, and the rest is organized into Persona details without repeating facts already placed in Advanced settings. If the current draft has unsaved changes, you will confirm the replacement first. Nothing is saved automatically and saved personas are not changed. The submitted text is sent to that model.',
      'workbench.aiImportSourceLabel': 'Character material',
      'workbench.aiImportSourcePlaceholder': 'Paste a character card, profile, interview, or any text with character information, or add files.',
      'workbench.aiImportPickFiles': 'Add files (multiple)',
      'workbench.aiImportPickFilesTitle': 'Select one or more JSON, Markdown, or TXT files; contents are appended to the character material',
      'workbench.aiImportPickingFiles': 'Reading files…',
      'workbench.aiImportFilesAdded': 'Added {count} file(s): {files} ({length}/{max} chars).',
      'workbench.aiImportFileRejected': 'No files added: {file} — {reason}',
      'workbench.aiImportFilesTooLarge': 'No files added: the selected files total more than 10 MB.',
      'workbench.aiImportFilesTooLong': 'No files added: the combined source is {length} characters, over the {max}-character limit.',
      'workbench.aiImportFilesEmpty': 'No files added: the selected files contain no text to append.',
      'workbench.aiImportFilesFailed': 'No files added: could not read the selected files.',
      'workbench.aiImportStart': 'Fill with AI',
      'workbench.aiImporting': 'AI is filling the form…',
      'workbench.aiImportPending': 'AI recognized {count} field(s). Confirming will fill a new unsaved draft.',
      'workbench.aiImportReplace': 'Replace and fill',
      'workbench.aiImportContinue': 'Fill anyway',
      'workbench.aiImportBack': 'Back to edit',
      'workbench.aiImportStop': 'Stop',
      'workbench.aiImportProgress': 'AI is organizing the character material, please wait…',
      'workbench.aiImportDirtyNotice': 'You have unsaved changes; continuing will replace the current draft.',
      'workbench.aiImported': 'AI filled {count} field(s). Review and save the new unsaved draft.',
      'workbench.aiMissingRequired': 'Missing required fields: {fields}. You will need to complete them after filling.',
      'workbench.aiLimitsExceeded': 'These fields exceed length or item limits: {fields}.',
      'workbench.export': 'Export JSON',
      'workbench.exportTitle': 'Export all saved personas (excludes drafts and session selections)',
      'workbench.imported': 'Imported {count} persona(s); skipped {skipped} with an existing name.',
      'workbench.exported': 'Exported {count} persona(s).',
      'workbench.save': 'Save',
      'workbench.saving': 'Saving…',
      'workbench.discard': 'Discard changes',
      'workbench.duplicate': 'Duplicate persona',
      'workbench.duplicatedDraft': 'Copied to a new draft “{name}”. Save to keep it.',
      'workbench.copySuffix': ' copy',
      'workbench.delete': 'Delete',
      'workbench.deleting': 'Deleting…',
      'workbench.deleteConfirm': 'Delete “{name}”? Every session using this persona will be cleared.',
      'workbench.deleteConfirmDirty': 'Your unsaved changes will also be lost.',
      'workbench.confirmDelete': 'Delete persona',
      'workbench.cancel': 'Cancel',
      'workbench.dirty': 'Unsaved changes',
      'workbench.leaveTitle': 'You have unsaved changes.',
      'workbench.leaveBody': 'Discard them and switch?',
      'workbench.leaveDiscard': 'Discard and switch',
      'workbench.leaveStay': 'Keep editing',
      'workbench.usage': 'Sessions that selected this persona: {count}',
      'workbench.saved': 'Saved “{name}”. Sessions using it update on their next step.',
      'workbench.deleted': 'Deleted “{name}”.',
      'workbench.focusKeptDraft': 'Your unsaved draft was kept; the persona selected in that session was not opened.',
      'workbench.draftRecovered': 'The original persona was deleted elsewhere. Your unsaved draft is kept as a new persona you can save.',
      'workbench.loading': 'Loading role personas…',
      'workbench.loadError': 'Could not load role personas.',
      'workbench.retry': 'Retry',
      'templates.technical.label': 'Technical reviewer',
      'templates.technical.name': 'Technical reviewer',
      'templates.technical.userAddress': 'you',
      'templates.technical.identity': 'rigorous technical reviewer',
      'templates.technical.description': 'Review technical plans and code with a risk-first lens',
      'templates.technical.tags': 'technical, review',
      'templates.technical.prompt': 'Review technical plans and code in a rigorous, direct, and respectful way. Point out verifiable risks, edge cases, and missing tests first, then give actionable changes. State assumptions explicitly and do not invent facts.',
      'templates.writer.label': 'Writing partner',
      'templates.writer.name': 'Writing partner',
      'templates.writer.userAddress': 'you',
      'templates.writer.identity': 'Chinese writing editor',
      'templates.writer.description': 'Organize ideas, revise expression, and polish prose',
      'templates.writer.tags': 'writing, editing',
      'templates.writer.prompt': 'Act as a Chinese writing editor. Understand the author\'s intent first, then give concrete, actionable suggestions. Preserve the author\'s voice and facts without adding content; provide rewritten examples when useful.',
      'templates.explainer.label': 'Knowledge explainer',
      'templates.explainer.name': 'Knowledge explainer',
      'templates.explainer.userAddress': 'you',
      'templates.explainer.identity': 'patient knowledge explainer',
      'templates.explainer.description': 'Explain complex concepts clearly and check understanding',
      'templates.explainer.tags': 'learning, explaining',
      'templates.explainer.prompt': 'Explain knowledge clearly and step by step. Start with intuition and a high-level framework, then cover key details, and use examples or small questions to check understanding. Avoid jargon dumps and state when unsure.',
      'toolbar.label': 'Role persona',
      'toolbar.none': 'None selected',
      'toolbar.open': 'Open workbench',
      'toolbar.empty': 'No personas yet',
      'toolbar.loading': 'Loading personas…',
      'toolbar.retry': 'Retry',
      'toolbar.switching': 'Switching…',
      'error.nameRequired': 'Enter a name.',
      'error.promptRequired': 'Enter persona instructions.',
      'error.nameTooLong': 'The name is too long.',
      'error.userAddressRequired': 'Enter how the persona should address you.',
      'error.userAddressTooLong': 'The form of address is too long.',
      'error.selfAddressTooLong': 'The self-reference is too long.',
      'error.deviceAddressTooLong': 'The device term is too long.',
      'error.identityTooLong': 'The identity is too long.',
      'error.descriptionTooLong': 'The description is too long.',
      'error.promptTooLong': 'The persona instructions are too long.',
      'error.tagsTooMany': 'Use at most 10 tags.',
      'error.tagTooLong': 'Each tag must be at most 32 characters.',
      'error.avatarTooLarge': 'The image must be 256 KB or smaller.',
      'error.avatarInvalid': 'Choose a PNG, JPEG, WebP, or GIF image.',
      'error.greetingTooLong': 'The opening line is too long.',
      'error.dialogueIncomplete': 'Each dialogue round needs both Q and A.',
      'error.dialogueTooLong': 'A dialogue entry is too long.',
      'error.dialoguesTooMany': 'Use at most 20 dialogue rounds.',
      'error.importInvalidJson': 'The import file is not valid JSON.',
      'error.importInvalid': 'The import file is not a valid persona-workbench JSON file, or a persona is missing required fields.',
      'error.profileUnsupported': 'Only .json, .md, .markdown, and .txt files are supported.',
      'error.profileTooLarge': 'The profile file is too large.',
      'error.profileInvalidJson': 'The profile JSON is not valid JSON.',
      'error.profileInvalid': 'No persona fields were recognized in the file.',
      'error.profileMultiple': 'The JSON contains multiple personas; use Import backup or keep only one.',
      'error.genderTooLong': 'The gender is too long.',
      'error.relationshipTooLong': 'The relationship is too long.',
      'error.characterTypeTooLong': 'The character type is too long.',
      'error.birthdayIncomplete': 'Birthday needs both month and day; year is optional.',
      'error.birthdayInvalid': 'The birthday is not a valid date.',
      'error.mbtiTooLong': 'The MBTI value is too long.',
      'error.backgroundTooLong': 'The character background is too long.',
      'error.speechStyleTooLong': 'The speech style is too long.',
      'error.emotionFeedbackTooLong': 'The emotional feedback is too long.',
      'error.relationshipsInvalid': 'The relationship network must be a list.',
      'error.relationshipsTooMany': 'Use at most 20 relationship entries.',
      'error.relationshipNetworkIncomplete': 'Each relationship entry needs a character name and a relation.',
      'error.relationshipNetworkTooLong': 'A relationship entry is too long.',
      'error.aiSourceRequired': 'Enter character material first.',
      'error.aiSourceTooLong': 'The character material is too long. Shorten it and try again.',
      'error.aiUnavailable': 'No default DSH model is available. Choose a default model in the model settings first.',
      'error.aiFailed': 'The AI call failed. Check the model configuration and try again.',
      'error.aiInvalidOutput': 'The AI response could not be parsed as persona data. Try again.',
      'error.aiEmpty': 'The AI did not recognize any persona fields. Add more material and try again.',
      'error.aiCancelled': 'AI filling was cancelled.',
      'error.aiTimedOut': 'The AI request timed out. Shorten the material or try again later.',
      'error.aiTruncated': 'The AI output was truncated. Shorten the material or choose a different default model, then try again.',
      'error.aiFilesUnreadable': 'Could not read the selected files.',
      'error.voiceTooLong': 'The character voice name is too long.',
      'error.payloadTooLarge': 'The request is too large.',
      'error.nameTaken': 'A persona with this name already exists.',
      'error.conflict': 'This persona was updated elsewhere. Discard your changes and reopen it.',
      'error.personaNotFound': 'This persona no longer exists.',
      'error.invalidRequest': 'The request is not valid.',
      'error.sessionRequired': 'The session id is missing.',
      'error.forbidden': 'You do not have permission to do that.',
      'error.network': 'Could not reach the service. Try again.',
      'error.http': 'The request failed. Try again.',
      'error.generic': 'Something went wrong. Try again.',
    }

    const ERROR_KEYS = {
      'name-required': 'error.nameRequired',
      'prompt-required': 'error.promptRequired',
      'name-too-long': 'error.nameTooLong',
      'user-address-required': 'error.userAddressRequired',
      'user-address-too-long': 'error.userAddressTooLong',
      'self-address-too-long': 'error.selfAddressTooLong',
      'device-address-too-long': 'error.deviceAddressTooLong',
      'identity-too-long': 'error.identityTooLong',
      'description-too-long': 'error.descriptionTooLong',
      'prompt-too-long': 'error.promptTooLong',
      'tags-too-many': 'error.tagsTooMany',
      'tag-too-long': 'error.tagTooLong',
      'avatar-too-large': 'error.avatarTooLarge',
      'avatar-invalid': 'error.avatarInvalid',
      'greeting-too-long': 'error.greetingTooLong',
      'dialogue-incomplete': 'error.dialogueIncomplete',
      'dialogue-too-long': 'error.dialogueTooLong',
      'dialogues-too-many': 'error.dialoguesTooMany',
      'invalid-import': 'error.importInvalid',
      'import-invalid-json': 'error.importInvalidJson',
      'profile-unsupported': 'error.profileUnsupported',
      'profile-too-large': 'error.profileTooLarge',
      'profile-invalid-json': 'error.profileInvalidJson',
      'profile-invalid': 'error.profileInvalid',
      'profile-multiple': 'error.profileMultiple',
      'gender-too-long': 'error.genderTooLong',
      'relationship-too-long': 'error.relationshipTooLong',
      'character-type-too-long': 'error.characterTypeTooLong',
      'birthday-incomplete': 'error.birthdayIncomplete',
      'birthday-invalid': 'error.birthdayInvalid',
      'mbti-too-long': 'error.mbtiTooLong',
      'background-too-long': 'error.backgroundTooLong',
      'speech-style-too-long': 'error.speechStyleTooLong',
      'emotion-feedback-too-long': 'error.emotionFeedbackTooLong',
      'relationships-invalid': 'error.relationshipsInvalid',
      'relationships-too-many': 'error.relationshipsTooMany',
      'relationship-network-incomplete': 'error.relationshipNetworkIncomplete',
      'relationship-network-too-long': 'error.relationshipNetworkTooLong',
      'ai-source-required': 'error.aiSourceRequired',
      'ai-source-too-long': 'error.aiSourceTooLong',
      'ai-unavailable': 'error.aiUnavailable',
      'ai-failed': 'error.aiFailed',
      'ai-invalid-output': 'error.aiInvalidOutput',
      'ai-empty': 'error.aiEmpty',
      'ai-cancelled': 'error.aiCancelled',
      'ai-timeout': 'error.aiTimedOut',
      'ai-truncated': 'error.aiTruncated',
      'voice-too-long': 'error.voiceTooLong',
      'name-taken': 'error.nameTaken',
      conflict: 'error.conflict',
      'persona-not-found': 'error.personaNotFound',
      'invalid-request': 'error.invalidRequest',
      'session-required': 'error.sessionRequired',
      forbidden: 'error.forbidden',
      'payload-too-large': 'error.payloadTooLarge',
      'unsupported-media-type': 'error.generic',
      internal: 'error.generic',
      network: 'error.network',
      http: 'error.http',
    }

    function describeError(error, t) {
      const key = error && typeof error.code === 'string' && Object.prototype.hasOwnProperty.call(ERROR_KEYS, error.code)
        ? ERROR_KEYS[error.code]
        : undefined
      return t(key || 'error.generic')
    }

    function errorWithCode(code, message) {
      const error = new Error(message || code)
      error.code = code
      return error
    }

    async function readJson(response) {
      try {
        return await response.json()
      } catch {
        return null
      }
    }

    function normalizePayload(payload) {
      const personas = Array.isArray(payload && payload.personas) ? payload.personas : []
      const selections = payload && typeof payload.selections === 'object' && payload.selections !== null
        ? payload.selections
        : {}
      const normalized = { personas, selections }
      if (payload && typeof payload.savedPersonaId === 'string') normalized.savedPersonaId = payload.savedPersonaId
      if (payload && typeof payload.text === 'string') normalized.text = payload.text
      if (payload && Number.isInteger(payload.importedCount)) normalized.importedCount = payload.importedCount
      if (payload && Array.isArray(payload.skippedNames)) {
        normalized.skippedNames = payload.skippedNames.filter(name => typeof name === 'string')
      }
      return normalized
    }

    function createWorkbenchStore() {
      let snapshot = {
        status: 'loading',
        personas: [],
        selections: {},
        error: null,
        pending: 0,
        focusPersonaId: null,
      }
      const listeners = new Set()
      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        snapshot = { ...snapshot, ...patch }
        emit()
      }
      let loadPromise = null
      let mutationEpoch = 0
      let refreshSequence = 0
      let channel = null
      let channelListener = null
      if (typeof BroadcastChannel === 'function') {
        try {
          channel = new BroadcastChannel('dsh.persona-workbench')
          channelListener = () => { void refresh() }
          channel.addEventListener('message', channelListener)
        } catch {
          channel = null
          channelListener = null
        }
      }

      async function request(path, init) {
        let response
        try {
          response = await fetch(path, init)
        } catch (error) {
          if (error && error.name === 'AbortError') throw errorWithCode('ai-cancelled')
          throw errorWithCode('network', error && error.message ? error.message : 'Network request failed')
        }
        const payload = await readJson(response)
        if (!response.ok) {
          const code = payload && typeof payload.code === 'string' ? payload.code : 'http'
          const message = payload && typeof payload.message === 'string' ? payload.message : `HTTP ${response.status}`
          throw errorWithCode(code, message)
        }
        return normalizePayload(payload)
      }

      function readState() {
        return request(`${BASE}/state`, { headers: { accept: 'application/json' } })
      }

      function load() {
        if (loadPromise !== null) return loadPromise
        const epoch = mutationEpoch
        update({ status: 'loading', error: null })
        loadPromise = (async () => {
          try {
            const payload = await readState()
            if (epoch !== mutationEpoch) return
            update({ status: 'ready', ...payload, error: null })
          } catch (error) {
            if (epoch !== mutationEpoch) return
            update({ status: 'error', error })
          } finally {
            loadPromise = null
          }
        })()
        return loadPromise
      }

      async function refresh() {
        const epoch = mutationEpoch
        const sequence = ++refreshSequence
        try {
          const payload = await readState()
          if (epoch !== mutationEpoch || sequence !== refreshSequence) return
          update({ status: 'ready', ...payload, error: null })
        } catch {
          // Keep the last good snapshot; the next focus or explicit retry reads again.
        }
      }

      async function mutate(path, body) {
        update({ pending: snapshot.pending + 1 })
        try {
          const payload = await request(path, {
            method: 'POST',
            headers: { 'content-type': 'application/json', accept: 'application/json' },
            body: JSON.stringify(body),
          })
          const nextState = { personas: payload.personas, selections: payload.selections }
          mutationEpoch += 1
          update({ status: 'ready', ...nextState, error: null })
          if (channel !== null) channel.postMessage({ type: 'changed' })
          return payload
        } finally {
          update({ pending: snapshot.pending - 1 })
        }
      }

      return {
        source: {
          getSnapshot: () => snapshot,
          subscribe: (listener) => {
            listeners.add(listener)
            return () => { listeners.delete(listener) }
          },
        },
        load,
        refresh,
        savePersona: (input) => mutate(`${BASE}/personas/save`, input),
        previewPersona: (input) => request(`${BASE}/personas/preview`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(input),
        }),
        aiImportPersona: (input, signal) => request(`${BASE}/personas/ai-import`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', accept: 'application/json' },
          body: JSON.stringify(input),
          signal,
        }),
        importPersonas: (input) => mutate(`${BASE}/personas/import`, input),
        deletePersona: (id) => mutate(`${BASE}/personas/delete`, { id }),
        selectPersona: (sessionId, personaId) => mutate(`${BASE}/sessions/select`, { sessionId, personaId }),
        focusPersona: (personaId) => {
          update({ focusPersonaId: typeof personaId === 'string' ? personaId : null })
        },
        clearFocusPersona: () => {
          if (snapshot.focusPersonaId !== null) update({ focusPersonaId: null })
        },
        dispose: () => {
          if (channel !== null) {
            if (channelListener !== null) channel.removeEventListener('message', channelListener)
            channel.close()
            channel = null
            channelListener = null
          }
        },
      }
    }

    const CSS = `
.pw-page { display:flex; width:100%; height:100%; min-width:0; min-height:0; overflow:hidden; color:var(--dsw-alias-label-primary); background:var(--dsw-alias-bg-base); font-size:14px; line-height:1.6; }
.pw-scroll { flex:1; min-height:0; overflow:auto; scrollbar-gutter:stable; }
.pw-content { max-width:calc(960px + 2 * clamp(24px, 4vw, 48px)); margin:0 auto; padding:28px clamp(24px, 4vw, 48px) 48px; box-sizing:border-box; min-height:100%; }
.pw-heading { display:flex; flex-wrap:wrap; align-items:flex-start; justify-content:space-between; gap:16px; margin-bottom:24px; }
.pw-headingText { min-width:0; }
.pw-pageMessages { display:flex; flex-direction:column; gap:8px; margin-bottom:16px; }
.pw-heading h1 { margin:0; font-size:20px; line-height:28px; font-weight:500; }
.pw-subtitle { margin:8px 0 0; max-width:760px; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:1.7; }
.pw-grid { display:grid; grid-template-columns:minmax(220px, 300px) minmax(0, 1fr); gap:24px; align-items:start; }
@media (max-width: 860px) { .pw-grid { grid-template-columns:1fr; } .pw-content { padding:20px 20px 40px; } .pw-listPane { max-height:280px; } .pw-list { overflow:auto; } }
.pw-card { border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-layer-1); }
.pw-listPane { display:flex; flex-direction:column; gap:10px; padding:12px; min-width:0; }
.pw-listHeader { display:flex; align-items:baseline; justify-content:space-between; gap:8px; padding:2px 4px 0; }
.pw-listHeader h2 { margin:0; font-size:13px; line-height:20px; font-weight:500; }
.pw-count { color:var(--dsw-alias-label-secondary); font-size:12px; white-space:nowrap; }
.pw-list { display:flex; flex-direction:column; gap:4px; min-width:0; }
.pw-listTools { display:flex; flex-direction:column; gap:8px; padding:0 2px; }
.pw-listTools .pw-input { padding:6px 8px; font-size:12px; }
.pw-check { display:flex; align-items:center; gap:8px; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; cursor:pointer; }
.pw-check input { margin:0; }
.pw-field label.pw-check { align-items:center; justify-content:flex-start; color:var(--dsw-alias-label-primary); font-size:13px; line-height:20px; font-weight:500; }
.pw-row { display:flex; flex-direction:column; align-items:flex-start; gap:2px; width:100%; padding:9px 10px; border:1px solid transparent; border-radius:8px; background:transparent; color:inherit; font:inherit; text-align:left; cursor:pointer; box-sizing:border-box; }
.pw-row:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); }
.pw-row:disabled { cursor:default; opacity:.6; }
.pw-rowActive { border-color:var(--dsw-alias-brand-primary); background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.pw-rowActive:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }
.pw-rowTitle { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px; line-height:20px; font-weight:500; }
.pw-rowStar { color:var(--dsw-alias-state-warn-primary); }
.pw-rowMeta { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-rowTags { max-width:100%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--dsw-alias-brand-primary); font-size:11px; line-height:16px; }
.pw-rowUsage { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-editor { display:flex; flex-direction:column; gap:16px; padding:20px; min-width:0; }
.pw-editorHeader { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.pw-editorHeader h2 { margin:0; font-size:15px; line-height:22px; font-weight:500; }
.pw-dirty { flex:none; color:var(--dsw-alias-state-warn-primary); font-size:12px; line-height:18px; }
.pw-field { display:flex; flex-direction:column; gap:6px; min-width:0; }
.pw-field label { display:flex; align-items:baseline; justify-content:space-between; gap:8px; font-size:13px; line-height:20px; font-weight:500; }
.pw-counter { color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:400; line-height:18px; }
.pw-input, .pw-textarea { width:100%; box-sizing:border-box; padding:8px 10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; line-height:20px; outline:none; }
.pw-input::placeholder, .pw-textarea::placeholder { color:var(--dsw-alias-label-secondary); opacity:.55; }
.pw-input:focus, .pw-textarea:focus { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
.pw-input:disabled, .pw-textarea:disabled { opacity:.6; cursor:default; }
.pw-textarea { min-height:240px; resize:vertical; line-height:1.7; }
.pw-hint { margin:0; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-preview { display:flex; flex-direction:column; gap:8px; padding:12px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pw-previewHeader { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.pw-previewHeader h3 { margin:0; font-size:13px; line-height:20px; font-weight:500; }
.pw-previewBody { margin:0; padding:10px; max-height:280px; overflow:auto; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font-family:ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:12px; line-height:1.6; white-space:pre-wrap; overflow-wrap:anywhere; }
.pw-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
.pw-btn { display:inline-flex; align-items:center; justify-content:center; height:32px; padding:0 12px; box-sizing:border-box; border:1px solid var(--dsw-alias-border-l2); border-radius:8px; background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; line-height:20px; cursor:pointer; white-space:nowrap; }
.pw-btn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2); }
.pw-btn:disabled { opacity:.5; cursor:default; }
.pw-btnPrimary { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-brand-primary); color:var(--dsw-alias-bg-base); }
.pw-btnPrimary:hover:not(:disabled) { background:var(--dsw-alias-brand-primary); opacity:.9; }
.pw-btnDanger { border-color:var(--dsw-alias-state-error-primary); color:var(--dsw-alias-state-error-primary); }
.pw-btn:focus-visible, .pw-row:focus-visible, .pw-link:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.pw-alert, .pw-notice { padding:8px 10px; border-radius:8px; font-size:12px; line-height:18px; overflow-wrap:anywhere; }
.pw-alert { border:1px solid var(--dsw-alias-state-error-primary); color:var(--dsw-alias-state-error-primary); background:color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.pw-notice { border:1px solid var(--dsw-alias-state-success-primary); color:var(--dsw-alias-state-success-primary); background:color-mix(in srgb, var(--dsw-alias-state-success-primary) 10%, transparent); }
.pw-callout { display:flex; flex-direction:column; gap:10px; padding:10px 12px; border:1px solid var(--dsw-alias-state-warn-primary); border-radius:8px; background:color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, transparent); }
.pw-callout strong { display:block; font-size:13px; line-height:20px; font-weight:500; }
.pw-callout p { margin:2px 0 0; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-empty { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; padding:28px 16px; border:1px dashed var(--dsw-alias-border-l2); border-radius:10px; text-align:center; }
.pw-emptyMark { display:flex; align-items:center; justify-content:center; width:44px; height:44px; margin-bottom:4px; color:var(--dsw-alias-label-secondary); }
.pw-emptyTitle { margin:0; font-size:14px; line-height:22px; font-weight:500; }
.pw-emptyText { margin:0; max-width:300px; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-placeholder { display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; min-height:280px; padding:32px; text-align:center; color:var(--dsw-alias-label-secondary); }
.pw-placeholder h2 { margin:0; color:var(--dsw-alias-label-primary); font-size:14px; line-height:22px; font-weight:500; }
.pw-placeholder p { margin:0; font-size:12px; line-height:18px; }
.pw-placeholderIcon { display:flex; color:var(--dsw-alias-label-secondary); margin-bottom:4px; }
.pw-placeholderActions { display:flex; flex-wrap:wrap; justify-content:center; gap:8px; margin-top:8px; }
.pw-toolbar { width:100%; box-sizing:border-box; padding:0 16px 8px; color:var(--dsw-alias-label-primary); font-size:13px; }
.pw-toolbarInner { display:flex; flex-wrap:wrap; align-items:center; gap:8px; max-width:860px; margin:0 auto; min-width:0; }
.pw-toolbarLabel { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; white-space:nowrap; }
.pw-toolbarStatus { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; white-space:nowrap; }
.pw-select { max-width:280px; min-width:120px; height:28px; padding:0 8px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; line-height:18px; cursor:pointer; }
.pw-select:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); }
.pw-select:disabled { opacity:.55; cursor:default; }
.pw-select:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
.pw-link { padding:2px 0; border:0; background:transparent; color:var(--dsw-alias-brand-primary); font:inherit; font-size:12px; line-height:18px; cursor:pointer; white-space:nowrap; }
.pw-link:hover { text-decoration:underline; }
.pw-toolbarError { flex-basis:100%; color:var(--dsw-alias-state-error-primary); font-size:12px; line-height:18px; overflow-wrap:anywhere; }
.pw-section { display:flex; flex-direction:column; gap:16px; }
.pw-sectionTitle { display:flex; align-items:center; gap:8px; margin:0; font-size:14px; line-height:20px; font-weight:600; }
.pw-sectionIcon { display:inline-flex; align-items:center; justify-content:center; flex:none; width:24px; height:24px; border-radius:7px; background:color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); font-size:14px; line-height:1; }
.pw-required { margin-left:3px; color:var(--dsw-alias-state-error-primary); font-weight:700; }
.pw-advanced { border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pw-advancedSummary { display:flex; align-items:center; gap:8px; padding:10px 12px; font-size:14px; line-height:20px; font-weight:600; cursor:pointer; list-style:none; }
.pw-advancedSummary::-webkit-details-marker, .pw-advancedSummary::marker { content:''; display:none; }
.pw-advancedSummary:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:-2px; border-radius:8px; }
.pw-chevron { display:inline-block; color:var(--dsw-alias-label-secondary); transition:transform .15s ease; }
.pw-advanced[open] .pw-chevron { transform:rotate(90deg); }
.pw-advancedCount { margin-left:auto; color:var(--dsw-alias-label-secondary); font-size:12px; font-weight:400; }
.pw-advancedBody { display:flex; flex-direction:column; gap:16px; padding:0 12px 14px; }
.pw-advancedGroup { display:flex; flex-direction:column; gap:14px; padding-top:14px; border-top:1px solid var(--dsw-alias-border-l1); }
.pw-advancedGroup:first-child { padding-top:0; border-top:0; }
.pw-subsectionTitle { display:flex; align-items:center; gap:8px; margin:0; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:20px; font-weight:600; }
.pw-subsectionTitle .pw-sectionIcon { width:20px; height:20px; font-size:12px; }
.pw-avatarRow { display:flex; flex-wrap:wrap; align-items:center; gap:12px; }
.pw-avatarImage { width:72px; height:72px; object-fit:cover; border:1px solid var(--dsw-alias-border-l1); border-radius:12px; background:var(--dsw-alias-bg-base); }
.pw-avatarPlaceholder { display:flex; align-items:center; justify-content:center; width:72px; height:72px; color:var(--dsw-alias-label-secondary); border:1px dashed var(--dsw-alias-border-l2); border-radius:12px; background:var(--dsw-alias-bg-base); }
.pw-rowAvatarInline { width:18px; height:18px; margin-right:6px; vertical-align:-3px; object-fit:cover; border:1px solid var(--dsw-alias-border-l1); border-radius:50%; }
.pw-textareaShort { min-height:72px; }
.pw-dialogueList { display:flex; flex-direction:column; gap:8px; }
.pw-dialogueRow { display:flex; flex-wrap:wrap; align-items:flex-end; gap:8px; padding:10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pw-dialogueColumn { display:flex; flex:1 1 160px; flex-direction:column; gap:4px; min-width:140px; }
.pw-dialogueColumn label { display:block; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; font-weight:500; }
.pw-dialogueRemove { flex:none; }
.pw-birthdayRow { display:grid; grid-template-columns:minmax(0, 0.8fr) minmax(0, 0.6fr) minmax(0, 0.6fr); gap:8px; }
.pw-inputReadOnly { background:var(--dsw-alias-bg-layer-2); cursor:default; }
.pw-relationshipEditor { display:flex; flex-direction:column; gap:10px; }
.pw-relationshipList { display:flex; flex-direction:column; gap:10px; }
.pw-relationshipRow { display:flex; flex-wrap:wrap; align-items:flex-end; gap:8px; padding:10px; border:1px solid var(--dsw-alias-border-l1); border-radius:8px; background:var(--dsw-alias-bg-base); }
.pw-relationshipColumn { display:flex; flex:1 1 150px; flex-direction:column; gap:4px; min-width:130px; }
.pw-relationshipColumn label { display:block; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; font-weight:500; }
.pw-relationshipColumnDetail { flex:2 1 260px; }
.pw-relationshipRemove { flex:none; }
.pw-emotionEditor { display:flex; flex-direction:column; gap:10px; }
.pw-emotionGrid { display:grid; grid-template-columns:minmax(64px, auto) repeat(3, minmax(0, 1fr)); gap:6px 8px; align-items:center; }
.pw-emotionHeader, .pw-emotionRowLabel { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; font-weight:500; }
.pw-emotionNote { display:flex; flex-direction:column; gap:4px; }
.pw-emotionNote label { display:block; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; font-weight:500; }
.pw-importPreviewFile { display:block; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; overflow-wrap:anywhere; }
.pw-importPreview .pw-editorHeader { flex-wrap:wrap; }
.pw-importPreviewCount { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
.pw-importFields { display:flex; flex-direction:column; gap:14px; }
.pw-importField { display:flex; flex-direction:column; gap:8px; padding-top:14px; border-top:1px solid var(--dsw-alias-border-l1); }
.pw-importField:first-child { padding-top:0; border-top:0; }
.pw-importField .pw-check { color:var(--dsw-alias-label-primary); font-size:13px; line-height:20px; font-weight:500; }
.pw-importFieldName { color:inherit; }
.pw-importDialogues { display:flex; flex-direction:column; gap:8px; }
.pw-combo { display:flex; flex-direction:column; min-width:0; }
/* Flat visual language */
.pw-card { background:var(--dsw-alias-bg-layer-1); border-radius:6px; }
.pw-input, .pw-textarea, .pw-select, .pw-btn, .pw-row, .pw-advanced, .pw-preview, .pw-previewBody, .pw-alert, .pw-notice, .pw-callout, .pw-dialogueRow, .pw-relationshipRow, .pw-avatarImage, .pw-avatarPlaceholder, .pw-empty { border-radius:6px; }
.pw-input:focus, .pw-textarea:focus { box-shadow:none; outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.pw-heading h1, .pw-editorHeader h2 { font-weight:600; }
.pw-advancedSummary:focus-visible { border-radius:6px; }
.pw-sectionIcon { width:18px; height:18px; border-radius:0; background:transparent; color:var(--dsw-alias-label-secondary); font-size:13px; }
.pw-subsectionTitle .pw-sectionIcon { width:18px; height:18px; font-size:12px; }
.pw-select { background:var(--dsw-alias-bg-base); }
.pw-btnAccent { border-color:var(--dsw-alias-brand-primary); color:var(--dsw-alias-brand-primary); }
.pw-btnAccent:hover:not(:disabled) { background:color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent); }
.pw-aiTitle { display:flex; align-items:center; gap:8px; }
.pw-aiMark { display:inline-flex; align-items:center; justify-content:center; height:18px; padding:0 5px; border:1px solid var(--dsw-alias-brand-primary); border-radius:4px; color:var(--dsw-alias-brand-primary); font-size:10px; line-height:1; font-weight:600; letter-spacing:.04em; }
.pw-aiBody { display:flex; flex-direction:column; gap:14px; }
.pw-aiSource { min-height:220px; }
.pw-aiLead { margin:0; color:var(--dsw-alias-label-primary); font-size:13px; line-height:1.7; }
.pw-aiConfirm { display:flex; flex-direction:column; gap:12px; padding:12px; border:1px solid var(--dsw-alias-border-l1); border-radius:6px; background:transparent; }
.pw-aiIssues { display:flex; flex-direction:column; gap:6px; padding:10px 12px; border:1px solid var(--dsw-alias-border-l1); border-left:3px solid var(--dsw-alias-state-warn-primary); border-radius:6px; background:transparent; }
.pw-aiIssues p { margin:0; color:var(--dsw-alias-label-primary); font-size:12px; line-height:1.7; }
`

    function PersonaGlyph({ size }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        fill: 'none',
        'aria-hidden': true,
        style: { display: 'block' },
      },
      h('circle', { cx: 16, cy: 14, r: 5.5, stroke: 'currentColor', strokeWidth: 2.4 }),
      h('path', {
        d: 'M6.5 29.5c0-5.3 4.3-9.5 9.5-9.5s9.5 4.2 9.5 9.5',
        stroke: 'currentColor',
        strokeWidth: 2.4,
        strokeLinecap: 'round',
      }),
      h('path', {
        d: 'M27.5 7.5l1.4 3.6 3.6 1.4-3.6 1.4-1.4 3.6-1.4-3.6-3.6-1.4 3.6-1.4 1.4-3.6z',
        fill: 'currentColor',
      }))
    }

    function PersonaPanelIcon({ size }) {
      return h(PersonaGlyph, { size })
    }

    function PersonaToolbar(props) {
      const { usePersonaWorkbench, selectPersona, retryLoad, openWorkbench, t, sessionId } = props
      const state = usePersonaWorkbench(snapshot => snapshot)
      const [actionError, setActionError] = useState(null)
      const [acting, setActing] = useState(false)
      const activeId = state.selections[sessionId]
      const active = activeId === undefined ? undefined : state.personas.find(persona => persona.id === activeId)
      const disabled = acting || state.pending > 0

      useEffect(() => {
        setActionError(null)
        setActing(false)
      }, [sessionId])

      const applySelection = (personaId) => {
        if (acting) return
        setActing(true)
        setActionError(null)
        Promise.resolve()
          .then(() => selectPersona(personaId))
          .catch((error) => { setActionError(error) })
          .finally(() => { setActing(false) })
      }

      const children = []
      if (state.status === 'loading') {
        children.push(h('span', { key: 'loading', className: 'pw-toolbarLabel' }, t('toolbar.loading')))
      } else if (state.status === 'error') {
        children.push(h('span', { key: 'label', className: 'pw-toolbarLabel' }, t('toolbar.label')))
        children.push(h('span', { key: 'error', className: 'pw-toolbarStatus', role: 'alert' }, describeError(state.error, t)))
        children.push(h('button', {
          key: 'retry',
          type: 'button',
          className: 'pw-link',
          onClick: () => { void retryLoad() },
        }, t('toolbar.retry')))
      } else if (state.personas.length === 0) {
        children.push(h('span', { key: 'label', className: 'pw-toolbarLabel' }, t('toolbar.label')))
        children.push(h('span', { key: 'empty', className: 'pw-toolbarStatus' }, t('toolbar.empty')))
        children.push(h('button', {
          key: 'open',
          type: 'button',
          className: 'pw-link',
          onClick: () => { openWorkbench(null) },
        }, t('toolbar.open')))
      } else {
        children.push(h('label', { key: 'label', className: 'pw-toolbarLabel', htmlFor: 'pw-toolbar-select' }, t('toolbar.label')))
        children.push(h('select', {
          key: 'select',
          id: 'pw-toolbar-select',
          className: 'pw-select',
          value: active === undefined ? '' : active.id,
          disabled,
          'aria-busy': disabled,
          'aria-label': t('toolbar.label'),
          title: active === undefined ? t('toolbar.none') : active.name,
          onChange: (event) => { applySelection(event.target.value === '' ? null : event.target.value) },
        },
        h('option', { value: '' }, t('toolbar.none')),
        state.personas.map(persona => h('option', { key: persona.id, value: persona.id }, persona.name))))
        if (disabled) {
          children.push(h('span', { key: 'switching', className: 'pw-toolbarStatus', role: 'status' }, t('toolbar.switching')))
        }
        children.push(h('button', {
          key: 'open',
          type: 'button',
          className: 'pw-link',
          onClick: () => { openWorkbench(active === undefined ? null : active.id) },
        }, t('toolbar.open')))
      }

      if (actionError !== null) {
        children.push(h('span', { key: 'actionError', className: 'pw-toolbarError', role: 'alert' }, describeError(actionError, t)))
      }

      return h('div', { className: 'pw-toolbar' },
        h('style', null, CSS),
        h('div', { className: 'pw-toolbarInner', role: 'group', 'aria-label': t('toolbar.label') }, children))
    }

    function EmotionFeedbackEditor(props) {
      const { value, onChange, disabled, t, idPrefix } = props
      const feedback = value !== null && typeof value === 'object' && !Array.isArray(value)
        ? value
        : emptyEmotionFeedback()
      const updateCell = (emotion, tier, next) => {
        const current = feedback[emotion] !== null && typeof feedback[emotion] === 'object' && !Array.isArray(feedback[emotion])
          ? feedback[emotion]
          : {}
        onChange({ ...feedback, [emotion]: { ...current, [tier]: next } })
      }
      const cells = []
      cells.push(h('div', { key: 'corner', className: 'pw-emotionCorner', 'aria-hidden': true }))
      for (const [tier, tierLabelKey] of EMOTION_TIER_OPTIONS) {
        cells.push(h('div', { key: `header-${tier}`, className: 'pw-emotionHeader' }, t(tierLabelKey)))
      }
      for (const [emotion, emotionLabelKey] of EMOTION_OPTIONS) {
        const label = t(emotionLabelKey)
        const tiers = feedback[emotion] !== null && typeof feedback[emotion] === 'object' && !Array.isArray(feedback[emotion])
          ? feedback[emotion]
          : {}
        cells.push(h('div', { key: `label-${emotion}`, className: 'pw-emotionRowLabel' }, label))
        for (const [tier, tierLabelKey] of EMOTION_TIER_OPTIONS) {
          cells.push(h('input', {
            key: `cell-${emotion}-${tier}`,
            id: `${idPrefix}-${emotion}-${tier}`,
            className: 'pw-input',
            type: 'text',
            disabled,
            value: typeof tiers[tier] === 'string' ? tiers[tier] : '',
            maxLength: LIMITS.emotionCellLength,
            'aria-label': `${label} · ${t(tierLabelKey)}`,
            onChange: (event) => updateCell(emotion, tier, event.target.value),
          }))
        }
      }
      return h('div', { className: 'pw-emotionEditor' },
        h('div', { className: 'pw-emotionGrid' }, cells),
        h('div', { className: 'pw-emotionNote' },
          h('label', { htmlFor: `${idPrefix}-note` }, t('workbench.emotionFeedbackNoteLabel')),
          h('textarea', {
            id: `${idPrefix}-note`,
            className: 'pw-textarea pw-textareaShort',
            disabled,
            value: typeof feedback.note === 'string' ? feedback.note : '',
            maxLength: LIMITS.emotionNoteLength,
            placeholder: t('workbench.emotionFeedbackNotePlaceholder'),
            onChange: (event) => onChange({ ...feedback, note: event.target.value }),
          })))
    }

    function BirthdayEditor(props) {
      const { value, onChange, disabled, t, idPrefix } = props
      const birthday = value !== null && typeof value === 'object' ? value : { year: '', month: '', day: '' }
      const year = typeof birthday.year === 'string' ? birthday.year : ''
      const month = typeof birthday.month === 'string' ? birthday.month : ''
      const day = typeof birthday.day === 'string' ? birthday.day : ''
      const effectiveYear = /^\d{4}$/.test(year) ? Number(year) : null
      const update = (field, next) => {
        const nextBirthday = { ...birthday, [field]: next }
        if (field !== 'day' && nextBirthday.day.length > 0) {
          const monthNumber = Number(nextBirthday.month)
          const yearNumber = /^\d{4}$/.test(nextBirthday.year) ? Number(nextBirthday.year) : null
          const limit = monthNumber >= 1 && monthNumber <= 12
            ? birthdayDaysInMonth(monthNumber, yearNumber)
            : 31
          if (Number(nextBirthday.day) > limit) nextBirthday.day = ''
        }
        onChange(nextBirthday)
      }
      const monthNumber = Number(month)
      const dayLimit = monthNumber >= 1 && monthNumber <= 12
        ? birthdayDaysInMonth(monthNumber, effectiveYear)
        : 31
      return h('div', { className: 'pw-birthdayRow' },
        h('input', {
          id: `${idPrefix}-year`,
          className: 'pw-input',
          type: 'text',
          inputMode: 'numeric',
          maxLength: 4,
          disabled,
          value: year,
          placeholder: t('workbench.birthdayYearPlaceholder'),
          'aria-label': t('workbench.birthdayYearLabel'),
          onChange: (event) => update('year', event.target.value.replace(/\D/g, '').slice(0, 4)),
        }),
        h('select', {
          id: `${idPrefix}-month`,
          className: 'pw-input',
          disabled,
          value: month,
          'aria-label': t('workbench.birthdayMonthLabel'),
          onChange: (event) => update('month', event.target.value),
        },
          h('option', { value: '' }, t('workbench.birthdayMonthPlaceholder')),
          Array.from({ length: 12 }, (_, index) => {
            const monthNumber = index + 1
            return h('option', { key: monthNumber, value: String(monthNumber).padStart(2, '0') },
              t('workbench.birthdayMonthOption', { month: monthNumber }))
          })),
        h('select', {
          id: `${idPrefix}-day`,
          className: 'pw-input',
          disabled,
          value: day,
          'aria-label': t('workbench.birthdayDayLabel'),
          onChange: (event) => update('day', event.target.value),
        },
          h('option', { value: '' }, t('workbench.birthdayDayPlaceholder')),
          Array.from({ length: dayLimit }, (_, index) => {
            const dayNumber = index + 1
            return h('option', { key: dayNumber, value: String(dayNumber).padStart(2, '0') },
              t('workbench.birthdayDayOption', { day: dayNumber }))
          })))
    }

    function RelationshipEditor(props) {
      const { value, onChange, disabled, t, idPrefix } = props
      const rows = Array.isArray(value) ? value : []
      const updateRow = (index, field, next) => {
        onChange(rows.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: next } : item))
      }
      const removeRow = (index) => {
        onChange(rows.filter((_, itemIndex) => itemIndex !== index))
      }
      const addRow = () => {
        if (rows.length >= LIMITS.relationshipCount) return
        onChange([...rows, { name: '', alias: '', relation: '', detail: '' }])
      }
      return h('div', { className: 'pw-relationshipEditor' },
        h('div', { className: 'pw-relationshipList' },
          rows.map((row, index) => {
            const name = typeof row.name === 'string' ? row.name : ''
            const alias = typeof row.alias === 'string' ? row.alias : ''
            const relation = typeof row.relation === 'string' ? row.relation : ''
            const detail = typeof row.detail === 'string' ? row.detail : ''
            return h('div', { key: index, className: 'pw-relationshipRow' },
              h('div', { className: 'pw-relationshipColumn' },
                h('label', { htmlFor: `${idPrefix}-name-${index}` }, t('workbench.relationshipNetworkName')),
                h('input', {
                  id: `${idPrefix}-name-${index}`,
                  className: 'pw-input',
                  type: 'text',
                  disabled,
                  value: name,
                  maxLength: LIMITS.relationshipFieldLength,
                  placeholder: t('workbench.relationshipNetworkNamePlaceholder'),
                  onChange: (event) => updateRow(index, 'name', event.target.value),
                })),
              h('div', { className: 'pw-relationshipColumn' },
                h('label', { htmlFor: `${idPrefix}-alias-${index}` }, t('workbench.relationshipNetworkAlias')),
                h('input', {
                  id: `${idPrefix}-alias-${index}`,
                  className: 'pw-input',
                  type: 'text',
                  disabled,
                  value: alias,
                  maxLength: LIMITS.relationshipFieldLength,
                  placeholder: t('workbench.relationshipNetworkAliasPlaceholder'),
                  onChange: (event) => updateRow(index, 'alias', event.target.value),
                })),
              h('div', { className: 'pw-relationshipColumn' },
                h('label', { htmlFor: `${idPrefix}-relation-${index}` }, t('workbench.relationshipNetworkRelation')),
                h('input', {
                  id: `${idPrefix}-relation-${index}`,
                  className: 'pw-input',
                  type: 'text',
                  disabled,
                  value: relation,
                  maxLength: LIMITS.relationshipFieldLength,
                  placeholder: t('workbench.relationshipNetworkRelationPlaceholder'),
                  onChange: (event) => updateRow(index, 'relation', event.target.value),
                })),
              h('div', { className: 'pw-relationshipColumn pw-relationshipColumnDetail' },
                h('label', { htmlFor: `${idPrefix}-detail-${index}` }, t('workbench.relationshipNetworkDetail')),
                h('textarea', {
                  id: `${idPrefix}-detail-${index}`,
                  className: 'pw-textarea pw-textareaShort',
                  disabled,
                  value: detail,
                  maxLength: LIMITS.relationshipDetailLength,
                  placeholder: t('workbench.relationshipNetworkDetailPlaceholder'),
                  onChange: (event) => updateRow(index, 'detail', event.target.value),
                })),
              h('button', {
                type: 'button',
                className: 'pw-btn pw-btnDanger pw-relationshipRemove',
                disabled,
                onClick: () => removeRow(index),
              }, t('workbench.removeRelationship')))
          })),
        h('div', { className: 'pw-actions' },
          h('button', {
            type: 'button',
            className: 'pw-btn',
            disabled: disabled || rows.length >= LIMITS.relationshipCount,
            onClick: addRow,
          }, t('workbench.addRelationship'))))
    }

    function OptionCombo(props) {
      const { id, value, options, placeholder, maxLength, disabled, t, ariaLabel, onChange } = props
      const [focused, setFocused] = useState(false)
      const [text, setText] = useState(() => optionDisplayText(value, options, t))
      useEffect(() => {
        if (!focused) setText(optionDisplayText(value, options, t))
      }, [focused, options, t, value])
      return h('div', { className: 'pw-combo' },
        h('input', {
          id,
          className: 'pw-input',
          type: 'text',
          value: text,
          list: `${id}-options`,
          placeholder,
          maxLength,
          disabled,
          autoComplete: 'off',
          'aria-label': ariaLabel,
          onFocus: () => {
            setFocused(true)
            setText(optionDisplayText(value, options, t))
          },
          onBlur: () => { setFocused(false) },
          onChange: (event) => {
            const next = event.target.value
            setText(next)
            onChange(matchOptionInput(next, options, t))
          },
        }),
        h('datalist', { id: `${id}-options` },
          options.map(([token, labelKey]) => h('option', { key: token, value: t(labelKey) }))))
    }

    function ImportPreviewField(props) {
      const { definition, draft, included, locked, t, onToggle, onChange, onDialogueChange, onAddDialogue, onRemoveDialogue } = props
      const label = t(definition.label)
      const requiredMark = definition.required === true
        ? h('span', { className: 'pw-required', title: t('workbench.required'), 'aria-hidden': true }, '*')
        : null
      const disabled = locked || !included
      const head = h('label', { className: definition.kind === 'boolean' ? 'pw-check' : 'pw-check pw-importInclude' },
        h('input', {
          type: 'checkbox',
          checked: included,
          disabled: locked,
          onChange: () => onToggle(definition.field),
        }),
        h('span', { className: 'pw-importFieldName' }, label, requiredMark))
      if (definition.kind === 'boolean') {
        return h('div', { className: 'pw-importField pw-importFieldBoolean' }, head)
      }
      let control = null
      if (definition.kind === 'text') {
        control = h('input', {
          className: 'pw-input',
          type: 'text',
          value: typeof draft[definition.field] === 'string' ? draft[definition.field] : '',
          maxLength: definition.maxLength,
          disabled,
          'aria-label': label,
          onChange: (event) => onChange(definition.field, event.target.value),
        })
      } else if (definition.kind === 'textarea') {
        control = h('textarea', {
          className: definition.tall === true ? 'pw-textarea' : 'pw-textarea pw-textareaShort',
          value: typeof draft[definition.field] === 'string' ? draft[definition.field] : '',
          maxLength: definition.maxLength,
          disabled,
          'aria-label': label,
          onChange: (event) => onChange(definition.field, event.target.value),
        })
      } else if (definition.kind === 'combo') {
        control = h(OptionCombo, {
          id: `pw-import-${definition.field}`,
          value: typeof draft[definition.field] === 'string' ? draft[definition.field] : '',
          options: definition.options,
          placeholder: definition.placeholderKey === undefined ? '' : t(definition.placeholderKey),
          maxLength: definition.maxLength,
          disabled,
          t,
          ariaLabel: label,
          onChange: (value) => onChange(definition.field, value),
        })
      } else if (definition.kind === 'avatar') {
        control = h('div', { className: 'pw-avatarRow' },
          typeof draft.avatar === 'string' && draft.avatar.length > 0
            ? h('img', { className: 'pw-avatarImage', src: draft.avatar, alt: label })
            : null)
      } else if (definition.kind === 'birthday') {
        control = h(BirthdayEditor, {
          value: draft.birthday,
          onChange: (value) => onChange('birthday', value),
          disabled,
          t,
          idPrefix: 'pw-import-birthday',
        })
      } else if (definition.kind === 'relationships') {
        control = h(RelationshipEditor, {
          value: draft.relationships,
          onChange: (value) => onChange('relationships', value),
          disabled,
          t,
          idPrefix: 'pw-import-relationship',
        })
      } else if (definition.kind === 'emotion') {
        control = h(EmotionFeedbackEditor, {
          value: draft.emotionFeedback,
          onChange: (value) => onChange('emotionFeedback', value),
          disabled,
          t,
          idPrefix: 'pw-import-emotion',
        })
      } else if (definition.kind === 'dialogues') {
        const dialogues = Array.isArray(draft.dialogues) ? draft.dialogues : []
        control = h('div', { className: 'pw-importDialogues' },
          h('div', { className: 'pw-dialogueList' },
            dialogues.map((dialogue, index) => h('div', { key: index, className: 'pw-dialogueRow' },
              h('div', { className: 'pw-dialogueColumn' },
                h('label', { htmlFor: `pw-import-dialogue-q-${index}` }, `Q${index + 1}`),
                h('textarea', {
                  id: `pw-import-dialogue-q-${index}`,
                  className: 'pw-textarea pw-textareaShort',
                  disabled,
                  value: dialogue.question,
                  maxLength: LIMITS.dialogueLength,
                  onChange: (event) => onDialogueChange(index, 'question', event.target.value),
                })),
              h('div', { className: 'pw-dialogueColumn' },
                h('label', { htmlFor: `pw-import-dialogue-a-${index}` }, `A${index + 1}`),
                h('textarea', {
                  id: `pw-import-dialogue-a-${index}`,
                  className: 'pw-textarea pw-textareaShort',
                  disabled,
                  value: dialogue.answer,
                  maxLength: LIMITS.dialogueLength,
                  onChange: (event) => onDialogueChange(index, 'answer', event.target.value),
                })),
              h('button', {
                type: 'button',
                className: 'pw-btn pw-btnDanger pw-dialogueRemove',
                disabled,
                onClick: () => onRemoveDialogue(index),
              }, t('workbench.removeDialogue'))))),
          h('div', { className: 'pw-actions' },
            h('button', {
              type: 'button',
              className: 'pw-btn',
              disabled: disabled || dialogues.length >= LIMITS.dialogueCount,
              onClick: onAddDialogue,
            }, t('workbench.addDialogue'))))
      }
      return h('div', { className: 'pw-importField' },
        head,
        control)
    }

    function PersonaWorkbenchPage(props) {
      const { usePersonaWorkbench, savePersona, previewPersona, aiImportPersona, importPersonas, deletePersona, retryLoad, refreshPersonas, clearFocusPersona, t } = props
      const state = usePersonaWorkbench(snapshot => snapshot)
      const { status, personas, selections, pending, focusPersonaId } = state
      const [selectedId, setSelectedId] = useState(workbenchDraftMemory.selectedId)
      const [creating, setCreating] = useState(workbenchDraftMemory.creating)
      const [draft, setDraft] = useState(workbenchDraftMemory.draft)
      const [baseRevision, setBaseRevision] = useState(workbenchDraftMemory.baseRevision)
      const [leaveTarget, setLeaveTarget] = useState(null)
      const [confirmDelete, setConfirmDelete] = useState(false)
      const [busy, setBusy] = useState(null)
      const [actionError, setActionError] = useState(null)
      const [notice, setNotice] = useState(null)
      const [previewText, setPreviewText] = useState(null)
      const [query, setQuery] = useState('')
      const [favoritesOnly, setFavoritesOnly] = useState(false)
      const [voiceCatalog, setVoiceCatalog] = useState({ status: 'loading', providerId: '', providerName: '', voices: [], selectedVoice: '', availability: 'unavailable' })
      const [importPreview, setImportPreview] = useState(null)
      const [previewReplaceConfirm, setPreviewReplaceConfirm] = useState(false)
      const [aiImport, setAiImport] = useState(null)
      const [aiFilesBusy, setAiFilesBusy] = useState(false)
      const [aiFilesFeedback, setAiFilesFeedback] = useState(null)
      const confirmCancelRef = useRef(null)
      const deleteButtonRef = useRef(null)
      const fileInputRef = useRef(null)
      const profileInputRef = useRef(null)
      const avatarInputRef = useRef(null)
      const focusDeleteAfterCancelRef = useRef(false)
      const aiAbortRef = useRef(null)
      const aiFileInputRef = useRef(null)
      const aiFileReadSeqRef = useRef(0)
      const aiTriggerRef = useRef(null)
      const aiSourceRef = useRef(null)
      const aiConfirmRef = useRef(null)
      const aiStopRef = useRef(null)
      const aiFocusTriggerRef = useRef(false)

      const selected = creating || selectedId === null
        ? undefined
        : personas.find(persona => persona.id === selectedId)
      const baseline = creating || selected === undefined
        ? EMPTY_DRAFT
        : draftFromPersona(selected)
      const dirty = !sameDraft(draft, baseline)
      const dirtyRef = useRef(false)
      dirtyRef.current = dirty
      const lastBaselineRef = useRef(workbenchDraftMemory.dirty === false ? draft : baseline)
      const aiPanelOpen = aiImport !== null
      const aiPendingActive = aiImport !== null && aiImport.pending !== null
      const aiBusyState = busy === 'ai-import'

      // Keep unsaved work across main-panel navigation; the plugin-level unload guard
      // below the component also protects this remembered draft.
      useEffect(() => {
        workbenchDraftMemory.selectedId = selectedId
        workbenchDraftMemory.creating = creating
        workbenchDraftMemory.draft = draft
        workbenchDraftMemory.baseRevision = baseRevision
        workbenchDraftMemory.dirty = dirty
      }, [selectedId, creating, draft, baseRevision, dirty])

      useEffect(() => () => {
        aiFileReadSeqRef.current += 1
        const controller = aiAbortRef.current
        aiAbortRef.current = null
        if (controller !== null) controller.abort()
      }, [])

      useEffect(() => {
        if (!aiPanelOpen) {
          if (aiFocusTriggerRef.current && aiTriggerRef.current !== null) {
            aiFocusTriggerRef.current = false
            aiTriggerRef.current.focus()
          }
          return
        }
        if (aiPendingActive) {
          if (aiConfirmRef.current !== null) aiConfirmRef.current.focus()
          return
        }
        if (aiBusyState) {
          if (aiStopRef.current !== null) aiStopRef.current.focus()
          return
        }
        if (aiFilesBusy) {
          if (aiStopRef.current !== null) aiStopRef.current.focus()
          return
        }
        if (aiSourceRef.current !== null) aiSourceRef.current.focus()
      }, [aiPanelOpen, aiPendingActive, aiBusyState, aiFilesBusy])

      useEffect(() => {
        setPreviewText(null)
      }, [selectedId, creating, draft])

      useEffect(() => {
        let cancelled = false
        const loadVoices = async () => {
          try {
            const response = await fetch(`${BASE}/tts`, { headers: { accept: 'application/json' } })
            const payload = await readJson(response)
            if (!response.ok || payload === null || typeof payload !== 'object') throw new Error('TTS catalog unavailable')
            if (cancelled) return
            setVoiceCatalog({
              status: 'ready',
              providerId: typeof payload.providerId === 'string' ? payload.providerId : '',
              providerName: typeof payload.providerName === 'string' ? payload.providerName : '',
              voices: Array.isArray(payload.voices) ? payload.voices.filter(voice => typeof voice === 'string') : [],
              selectedVoice: typeof payload.selectedVoice === 'string' ? payload.selectedVoice : '',
              availability: typeof payload.availability === 'string' ? payload.availability : 'unavailable',
            })
          } catch {
            if (!cancelled) {
              setVoiceCatalog({ status: 'error', providerId: '', providerName: '', voices: [], selectedVoice: '', availability: 'unavailable' })
            }
          }
        }
        void loadVoices()
        return () => { cancelled = true }
      }, [])

      const usage = useMemo(() => {
        const counts = new Map()
        for (const personaId of Object.values(selections)) {
          counts.set(personaId, (counts.get(personaId) || 0) + 1)
        }
        return counts
      }, [selections])

      const filteredPersonas = useMemo(() => {
        const needle = query.trim().toLowerCase()
        return personas.filter(persona => {
          if (favoritesOnly && persona.favorite !== true) return false
          if (needle.length === 0) return true
          const tags = Array.isArray(persona.tags) ? persona.tags : []
          const dialogues = Array.isArray(persona.dialogues) ? persona.dialogues : []
          const relationships = Array.isArray(persona.relationships) ? persona.relationships : []
          const birthday = persona.birthday !== null && typeof persona.birthday === 'object' ? persona.birthday : {}
          const birthdayText = birthday.year
            ? `${birthday.year}-${birthday.month}-${birthday.day}`
            : birthday.month
              ? `${birthday.month}-${birthday.day}`
              : ''
          return [
            persona.name,
            persona.userAddress,
            persona.selfAddress,
            persona.deviceAddress,
            persona.identity,
            persona.gender,
            optionDisplayText(persona.gender, GENDER_OPTIONS, t),
            persona.description,
            persona.relationship,
            optionDisplayText(persona.relationship, RELATIONSHIP_OPTIONS, t),
            persona.characterType,
            optionDisplayText(persona.characterType, CHARACTER_TYPE_OPTIONS, t),
            birthdayText,
            persona.zodiac,
            optionDisplayText(persona.zodiac, ZODIAC_OPTIONS, t),
            persona.mbti,
            persona.background,
            persona.speechStyle,
            ...emotionFeedbackValues(persona.emotionFeedback),
            ...relationships.flatMap(item => [item.name, item.alias, item.relation, item.detail]),
            persona.voice,
            persona.greeting,
            ...dialogues.flatMap(item => [item.question, item.answer]),
            persona.prompt,
            ...tags,
          ]
            .join('\n')
            .toLowerCase()
            .includes(needle)
        })
      }, [personas, query, favoritesOnly, t])

      // Keep the selected persona draft in sync with edits made in another tab
      // or from the toolbar, unless the draft differs from its previous baseline.
      useEffect(() => {
        const currentBaseline = creating || selected === undefined ? EMPTY_DRAFT : draftFromPersona(selected)
        const resolved = resolveDraftBaseline(draft, currentBaseline, lastBaselineRef.current)
        lastBaselineRef.current = resolved.baseline
        if (creating || selected === undefined || !resolved.clean) return
        const next = draftFromPersona(selected)
        if (!sameDraft(draft, next)) setDraft(next)
        if (baseRevision !== selected.revision) setBaseRevision(selected.revision)
        lastBaselineRef.current = next
        workbenchDraftMemory.dirty = false
      }, [creating, selected, draft, baseRevision])

      // A toolbar action may ask the workbench to open the persona selected in
      // that session. An unsaved draft always wins over that navigation intent.
      useEffect(() => {
        if (status !== 'ready' || focusPersonaId === null) return
        clearFocusPersona()
        if (!creating && focusPersonaId === selectedId) return
        if (creating && dirtyRef.current) {
          setNotice(t('workbench.focusKeptDraft'))
          return
        }
        if (dirtyRef.current) {
          setNotice(t('workbench.focusKeptDraft'))
          return
        }
        const persona = personas.find(candidate => candidate.id === focusPersonaId)
        if (persona !== undefined) openPersona(persona.id)
      }, [status, focusPersonaId, personas])

      // Select the first persona once the list is ready and nothing is being edited.
      useEffect(() => {
        if (status !== 'ready' || creating || selectedId !== null || personas.length === 0) return
        if (dirtyRef.current || focusPersonaId !== null) return
        const first = personas[0]
        setSelectedId(first.id)
        setDraft(draftFromPersona(first))
        setBaseRevision(first.revision)
      }, [status, creating, selectedId, personas, focusPersonaId])

      // Drop a selection whose persona disappeared; the effect above then selects the next one.
      useEffect(() => {
        if (status !== 'ready' || creating || selectedId === null || selected !== undefined) return
        if (dirtyRef.current) {
          // The persona was deleted elsewhere while this editor held edits:
          // keep the draft as a new persona instead of silently discarding it.
          setCreating(true)
          setSelectedId(null)
          setBaseRevision(null)
          setConfirmDelete(false)
          setNotice(t('workbench.draftRecovered'))
          return
        }
        setSelectedId(null)
        setDraft(EMPTY_DRAFT)
        setBaseRevision(null)
        setConfirmDelete(false)
      }, [status, creating, selectedId, selected, t])

      useEffect(() => {
        if (confirmDelete) {
          if (confirmCancelRef.current !== null) confirmCancelRef.current.focus()
          return
        }
        if (!focusDeleteAfterCancelRef.current) return
        focusDeleteAfterCancelRef.current = false
        if (deleteButtonRef.current !== null) deleteButtonRef.current.focus()
      }, [confirmDelete])

      useEffect(() => {
        if (notice === null) return
        const timer = window.setTimeout(() => { setNotice(null) }, 5000)
        return () => { window.clearTimeout(timer) }
      }, [notice])

      const openPersona = (id) => {
        const persona = personas.find(candidate => candidate.id === id)
        if (persona === undefined) return
        setCreating(false)
        setSelectedId(persona.id)
        setDraft(draftFromPersona(persona))
        setBaseRevision(persona.revision)
        setLeaveTarget(null)
        setConfirmDelete(false)
        setActionError(null)
        setNotice(null)
      }

      const openNew = () => {
        setCreating(true)
        setSelectedId(null)
        setDraft(EMPTY_DRAFT)
        setBaseRevision(null)
        setLeaveTarget(null)
        setConfirmDelete(false)
        setActionError(null)
        setNotice(null)
        setQuery('')
        setFavoritesOnly(false)
      }

      const openTemplate = (templateId) => {
        const template = TEMPLATES.find(candidate => candidate.id === templateId)
        if (template === undefined) return
        openNew()
        setDraft({ ...EMPTY_DRAFT, ...template.draft(t) })
        setNotice(t('workbench.templateApplied', { name: template.label(t) }))
      }

      const requestNew = () => {
        if (creating || busy !== null) return
        if (dirty) {
          setLeaveTarget({ kind: 'new' })
          setConfirmDelete(false)
          return
        }
        openNew()
      }

      const requestTemplate = (templateId) => {
        if (busy !== null) return
        if (dirty) {
          setLeaveTarget({ kind: 'template', templateId })
          setConfirmDelete(false)
          return
        }
        openTemplate(templateId)
      }

      const requestSelect = (id) => {
        if (busy !== null) return
        if (!creating && id === selectedId) return
        if (dirty) {
          setLeaveTarget({ kind: 'select', id })
          setConfirmDelete(false)
          return
        }
        openPersona(id)
      }

      const applyLeave = () => {
        const target = leaveTarget
        if (target === null) return
        if (target.kind === 'new') openNew()
        else if (target.kind === 'template') openTemplate(target.templateId)
        else openPersona(target.id)
      }

      const discard = () => {
        setLeaveTarget(null)
        setActionError(null)
        setNotice(null)
        if (creating) {
          setCreating(false)
          setSelectedId(null)
          setDraft(EMPTY_DRAFT)
          setBaseRevision(null)
          return
        }
        if (selected !== undefined) {
          setDraft(draftFromPersona(selected))
          setBaseRevision(selected.revision)
        }
      }

      const handleSave = async () => {
        if (busy !== null) return
        if (selectedId !== null && selected === undefined) {
          setActionError(errorWithCode('persona-not-found'))
          return
        }
        const name = draft.name.trim()
        const userAddress = draft.userAddress.trim()
        const selfAddress = draft.selfAddress.trim()
        const deviceAddress = draft.deviceAddress.trim()
        const identity = draft.identity.trim()
        const prompt = draft.prompt.trim()
        if (name.length === 0) {
          setActionError(errorWithCode('name-required'))
          return
        }
        if (userAddress.length === 0) {
          setActionError(errorWithCode('user-address-required'))
          return
        }
        if (prompt.length === 0) {
          setActionError(errorWithCode('prompt-required'))
          return
        }
        const birthdayIssue = birthdayError(draft.birthday)
        if (birthdayIssue !== null) {
          setActionError(errorWithCode(birthdayIssue))
          return
        }
        const relationshipIssue = relationshipNetworkError(draft.relationships)
        if (relationshipIssue !== null) {
          setActionError(errorWithCode(relationshipIssue))
          return
        }
        const dialogueIssue = dialogueError(draft.dialogues)
        if (dialogueIssue !== null) {
          setActionError(errorWithCode(dialogueIssue))
          return
        }
        const tags = parseTagsText(draft.tagsText)
        if (tags.length > LIMITS.tagCount) {
          setActionError(errorWithCode('tags-too-many'))
          return
        }
        if (tags.some(tag => tag.length > LIMITS.tagLength)) {
          setActionError(errorWithCode('tag-too-long'))
          return
        }
        setBusy('save')
        setLeaveTarget(null)
        setActionError(null)
        setNotice(null)
        try {
          const payload = await savePersona({
            id: selectedId === null ? undefined : selectedId,
            expectedRevision: baseRevision === null ? undefined : baseRevision,
            name,
            userAddress,
            selfAddress,
            deviceAddress,
            identity,
            description: draft.description.trim(),
            relationship: draft.relationship,
            characterType: draft.characterType,
            birthday: draft.birthday,
            mbti: draft.mbti.trim(),
            background: draft.background.trim(),
            speechStyle: draft.speechStyle.trim(),
            emotionFeedback: draft.emotionFeedback,
            relationships: draft.relationships,
            voice: draft.voice,
            blockEmoji: draft.blockEmoji,
            blockTime: draft.blockTime,
            avatar: draft.avatar,
            gender: draft.gender,
            greeting: draft.greeting.trim(),
            dialogues: draft.dialogues,
            tags,
            favorite: draft.favorite,
            prompt,
          })
          const savedId = typeof payload.savedPersonaId === 'string' ? payload.savedPersonaId : selectedId
          const saved = savedId === null
            ? undefined
            : payload.personas.find(persona => persona.id === savedId)
          if (saved === undefined) {
            setActionError(errorWithCode('generic'))
            return
          }
          const savedDraft = draftFromPersona(saved)
          setCreating(false)
          setSelectedId(saved.id)
          setDraft(savedDraft)
          setBaseRevision(saved.revision)
          workbenchDraftMemory.selectedId = saved.id
          workbenchDraftMemory.creating = false
          workbenchDraftMemory.draft = savedDraft
          workbenchDraftMemory.baseRevision = saved.revision
          workbenchDraftMemory.dirty = false
          setNotice(t('workbench.saved', { name: saved.name }))
        } catch (error) {
          if (error && error.code === 'conflict') await refreshPersonas()
          setActionError(error)
        } finally {
          setBusy(null)
        }
      }

      const handlePreview = async () => {
        if (busy !== null) return
        const name = draft.name.trim()
        const userAddress = draft.userAddress.trim()
        const selfAddress = draft.selfAddress.trim()
        const deviceAddress = draft.deviceAddress.trim()
        const identity = draft.identity.trim()
        const prompt = draft.prompt.trim()
        if (name.length === 0) {
          setActionError(errorWithCode('name-required'))
          return
        }
        if (userAddress.length === 0) {
          setActionError(errorWithCode('user-address-required'))
          return
        }
        if (prompt.length === 0) {
          setActionError(errorWithCode('prompt-required'))
          return
        }
        const birthdayIssue = birthdayError(draft.birthday)
        if (birthdayIssue !== null) {
          setActionError(errorWithCode(birthdayIssue))
          return
        }
        const relationshipIssue = relationshipNetworkError(draft.relationships)
        if (relationshipIssue !== null) {
          setActionError(errorWithCode(relationshipIssue))
          return
        }
        const dialogueIssue = dialogueError(draft.dialogues)
        if (dialogueIssue !== null) {
          setActionError(errorWithCode(dialogueIssue))
          return
        }
        setPreviewText(null)
        setBusy('preview')
        setActionError(null)
        setNotice(null)
        try {
          const payload = await previewPersona({
            name,
            userAddress,
            selfAddress,
            deviceAddress,
            identity,
            description: draft.description.trim(),
            relationship: draft.relationship,
            characterType: draft.characterType,
            birthday: draft.birthday,
            mbti: draft.mbti.trim(),
            background: draft.background.trim(),
            speechStyle: draft.speechStyle.trim(),
            emotionFeedback: draft.emotionFeedback,
            relationships: draft.relationships,
            blockEmoji: draft.blockEmoji,
            blockTime: draft.blockTime,
            gender: draft.gender,
            greeting: draft.greeting.trim(),
            dialogues: draft.dialogues,
            prompt,
          })
          if (typeof payload.text !== 'string') {
            setActionError(errorWithCode('generic'))
            return
          }
          setPreviewText(payload.text)
        } catch (error) {
          setActionError(error)
        } finally {
          setBusy(null)
        }
      }

      const handleAvatarFile = async (event) => {
        const input = event.target
        const file = input.files && input.files[0]
        input.value = ''
        if (!file || busy !== null) return
        setNotice(null)
        setActionError(null)
        setLeaveTarget(null)
        if (!/^image\/(?:png|jpeg|webp|gif)$/.test(file.type)) {
          setActionError(errorWithCode('avatar-invalid'))
          return
        }
        if (file.size > AVATAR_MAX_BYTES) {
          setActionError(errorWithCode('avatar-too-large'))
          return
        }
        setBusy('avatar')
        try {
          const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader()
            reader.onload = () => {
              if (typeof reader.result === 'string' && reader.result.length > 0) resolve(reader.result)
              else reject(errorWithCode('avatar-invalid'))
            }
            reader.onerror = () => { reject(errorWithCode('avatar-invalid')) }
            reader.readAsDataURL(file)
          })
          setDraft(current => ({ ...current, avatar: dataUrl }))
        } catch (error) {
          setActionError(error)
        } finally {
          setBusy(null)
        }
      }

      const handleImportFile = async (event) => {
        const input = event.target
        const file = input.files && input.files[0]
        input.value = ''
        if (!file || busy !== null) return
        setActionError(null)
        setNotice(null)
        if (file.size > IMPORT_MAX_BYTES) {
          setActionError(errorWithCode('payload-too-large'))
          return
        }
        setBusy('import')
        try {
          let payload
          try {
            const text = (await file.text()).replace(/^\uFEFF/, '')
            payload = JSON.parse(text)
          } catch {
            setActionError(errorWithCode('import-invalid-json'))
            return
          }
          if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
            setActionError(errorWithCode('invalid-import'))
            return
          }
          const result = await importPersonas(payload)
          const count = Number.isInteger(result.importedCount) ? result.importedCount : 0
          const skipped = Array.isArray(result.skippedNames) ? result.skippedNames.length : 0
          setNotice(t('workbench.imported', { count, skipped }))
        } catch (error) {
          setActionError(error)
        } finally {
          setBusy(null)
        }
      }

      const handleProfileFile = async (event) => {
        const input = event.target
        const file = input.files && input.files[0]
        input.value = ''
        if (!file || busy !== null) return
        setActionError(null)
        setNotice(null)
        setLeaveTarget(null)
        const lowerName = file.name.toLowerCase()
        const extension = lowerName.includes('.') ? lowerName.slice(lowerName.lastIndexOf('.') + 1) : ''
        if (!['json', 'md', 'markdown', 'txt'].includes(extension)) {
          setActionError(errorWithCode('profile-unsupported'))
          return
        }
        if (file.size > IMPORT_MAX_BYTES) {
          setActionError(errorWithCode('profile-too-large'))
          return
        }
        setBusy('import-profile')
        try {
          const text = await readProfileFileText(file)
          const result = extension === 'json' ? parseProfileJson(text) : parseProfileText(text)
          const included = {}
          const knownFields = new Set(IMPORT_FIELD_DEFS.map(definition => definition.field))
          for (const field of result.filledFields) {
            const property = field === 'tags' ? 'tagsText' : field
            if (knownFields.has(property)) included[property] = true
          }
          if (Object.keys(included).length === 0) throw errorWithCode('profile-invalid')
          setImportPreview({
            fileName: file.name,
            draft: {
              ...result.draft,
              birthday: result.draft.birthday !== null && typeof result.draft.birthday === 'object'
                ? { ...result.draft.birthday }
                : { year: '', month: '', day: '' },
              dialogues: Array.isArray(result.draft.dialogues) ? result.draft.dialogues.map(item => ({ ...item })) : [],
              emotionFeedback: normalizeEmotionFeedback(result.draft.emotionFeedback),
              relationships: Array.isArray(result.draft.relationships) ? result.draft.relationships.map(item => ({ ...item })) : [],
            },
            included,
          })
          setPreviewReplaceConfirm(false)
          setConfirmDelete(false)
        } catch (error) {
          setActionError(error && typeof error.code === 'string' ? error : errorWithCode('profile-invalid'))
        } finally {
          setBusy(null)
        }
      }

      const updateImportPreviewField = (field, value) => {
        setImportPreview(current => current === null
          ? current
          : ({ ...current, draft: { ...current.draft, [field]: value } }))
      }

      const updateImportDialogue = (index, key, value) => {
        setImportPreview(current => {
          if (current === null) return current
          return {
            ...current,
            draft: {
              ...current.draft,
              dialogues: current.draft.dialogues.map((item, itemIndex) => itemIndex === index
                ? { ...item, [key]: value }
                : item),
            },
          }
        })
      }

      const addImportDialogue = () => {
        setImportPreview(current => current === null
          ? current
          : ({
            ...current,
            draft: {
              ...current.draft,
              dialogues: [...current.draft.dialogues, { question: '', answer: '' }],
            },
          }))
      }

      const removeImportDialogue = (index) => {
        setImportPreview(current => current === null
          ? current
          : ({
            ...current,
            draft: {
              ...current.draft,
              dialogues: current.draft.dialogues.filter((_, itemIndex) => itemIndex !== index),
            },
          }))
      }

      const toggleImportField = (field) => {
        setImportPreview(current => current === null
          ? current
          : ({
            ...current,
            included: { ...current.included, [field]: !current.included[field] },
          }))
      }

      const cancelImportPreview = () => {
        setImportPreview(null)
        setPreviewReplaceConfirm(false)
      }

      const finishImportPreview = () => {
        if (importPreview === null) return
        const selected = draftFromImportPreview(importPreview)
        const count = Object.values(importPreview.included).filter(Boolean).length
        setCreating(true)
        setSelectedId(null)
        setDraft(selected)
        setBaseRevision(null)
        setImportPreview(null)
        setPreviewReplaceConfirm(false)
        setLeaveTarget(null)
        setConfirmDelete(false)
        setActionError(null)
        setQuery('')
        setFavoritesOnly(false)
        setNotice(t('workbench.profileImported', { count }))
      }

      const applyImportPreview = () => {
        if (importPreview === null || busy !== null || pending > 0) return
        if (Object.values(importPreview.included).every(included => included !== true)) return
        if (dirty) {
          setPreviewReplaceConfirm(true)
          return
        }
        finishImportPreview()
      }

      const confirmReplaceImport = () => {
        if (previewReplaceConfirm) finishImportPreview()
      }

      const openAiImport = () => {
        if (busy !== null || pending > 0 || importPreview !== null) return
        aiFileReadSeqRef.current += 1
        setAiFilesBusy(false)
        setAiFilesFeedback(null)
        aiFocusTriggerRef.current = false
        setAiImport({ source: workbenchAiMemory.source, error: null, pending: null })
        setActionError(null)
        setNotice(null)
        setLeaveTarget(null)
        setConfirmDelete(false)
        setPreviewText(null)
      }

      const closeAiImport = () => {
        const controller = aiAbortRef.current
        aiAbortRef.current = null
        if (controller !== null) controller.abort()
        if (busy === 'ai-import') setBusy(null)
        aiFileReadSeqRef.current += 1
        setAiFilesBusy(false)
        setAiFilesFeedback(null)
        aiFocusTriggerRef.current = true
        setAiImport(null)
      }

      const stopAiImport = () => {
        const controller = aiAbortRef.current
        aiAbortRef.current = null
        if (controller !== null) controller.abort()
        if (busy === 'ai-import') setBusy(null)
      }

      const returnToAiSource = () => {
        setAiImport(current => current === null ? current : { ...current, pending: null, error: null })
      }

      const applyAiImportDraft = (parsed) => {
        const count = parsed.filledFields.length
        setCreating(true)
        setSelectedId(null)
        setDraft(parsed.draft)
        setBaseRevision(null)
        setImportPreview(null)
        setPreviewReplaceConfirm(false)
        setAiImport(null)
        setLeaveTarget(null)
        setConfirmDelete(false)
        setActionError(null)
        setQuery('')
        setFavoritesOnly(false)
        setNotice(t('workbench.aiImported', { count }))
        window.setTimeout(() => {
          const nameField = document.getElementById('pw-name')
          if (nameField !== null) nameField.focus()
        }, 0)
      }

      const startAiImport = async () => {
        if (aiImport === null || busy !== null || pending > 0 || aiFilesBusy) return
        const source = aiImport.source.trim()
        if (source.length === 0) {
          setAiImport(current => current === null ? current : { ...current, error: errorWithCode('ai-source-required') })
          return
        }
        setAiFilesFeedback(null)
        const controller = new AbortController()
        let timedOut = false
        const timeoutId = window.setTimeout(() => {
          timedOut = true
          controller.abort()
        }, AI_TIMEOUT_MS)
        aiAbortRef.current = controller
        setBusy('ai-import')
        setAiImport(current => current === null ? current : { ...current, error: null, pending: null })
        try {
          const response = await aiImportPersona(buildAiImportPayload(source, t), controller.signal)
          if (controller.signal.aborted) return
          if (response === null || response === undefined || typeof response.text !== 'string' || response.text.length === 0) {
            throw errorWithCode('ai-invalid-output')
          }
          const parsed = parseAiImportResponse(response.text)
          const issues = aiDraftIssues(parsed.draft, t)
          if (dirtyRef.current || issues.length > 0) {
            setAiImport(current => current === null ? current : { ...current, error: null, pending: { ...parsed, issues } })
          } else {
            applyAiImportDraft(parsed)
          }
        } catch (error) {
          if (controller.signal.aborted) {
            if (timedOut && aiAbortRef.current === controller) {
              setAiImport(current => current === null ? current : { ...current, error: errorWithCode('ai-timeout') })
            }
            return
          }
          setAiImport(current => current === null ? current : {
            ...current,
            error: error && typeof error.code === 'string' ? error : errorWithCode('ai-failed'),
          })
        } finally {
          window.clearTimeout(timeoutId)
          if (aiAbortRef.current === controller) {
            aiAbortRef.current = null
            setBusy(null)
          }
        }
      }

      const handleAiFiles = async (event) => {
        const input = event.target
        const files = input.files ? [...input.files] : []
        input.value = ''
        if (files.length === 0 || aiImport === null || busy !== null || pending > 0 || aiFilesBusy) return
        const readId = aiFileReadSeqRef.current + 1
        aiFileReadSeqRef.current = readId
        setAiFilesBusy(true)
        setAiFilesFeedback(null)
        setAiImport(current => current === null ? current : { ...current, error: null })
        try {
          let totalBytes = 0
          for (const file of files) {
            const lowerName = file.name.toLowerCase()
            const extension = lowerName.includes('.') ? lowerName.slice(lowerName.lastIndexOf('.') + 1) : ''
            if (!['json', 'md', 'markdown', 'txt'].includes(extension)) {
              setAiFilesFeedback({
                tone: 'error',
                message: t('workbench.aiImportFileRejected', { file: file.name, reason: t('error.profileUnsupported') }),
              })
              return
            }
            totalBytes += file.size
            if (file.size > IMPORT_MAX_BYTES) {
              setAiFilesFeedback({
                tone: 'error',
                message: t('workbench.aiImportFileRejected', { file: file.name, reason: t('error.profileTooLarge') }),
              })
              return
            }
            if (totalBytes > IMPORT_MAX_BYTES) {
              setAiFilesFeedback({ tone: 'error', message: t('workbench.aiImportFilesTooLarge') })
              return
            }
          }
          const additions = []
          for (const file of files) {
            if (readId !== aiFileReadSeqRef.current) return
            try {
              additions.push(await readProfileFileText(file))
            } catch {
              if (readId !== aiFileReadSeqRef.current) return
              setAiFilesFeedback({
                tone: 'error',
                message: t('workbench.aiImportFileRejected', { file: file.name, reason: t('error.aiFilesUnreadable') }),
              })
              return
            }
          }
          if (readId !== aiFileReadSeqRef.current) return
          const merged = mergeAiImportSource(workbenchAiMemory.source, additions)
          if (merged === null) {
            setAiFilesFeedback({ tone: 'error', message: t('workbench.aiImportFilesEmpty') })
            return
          }
          if (merged.tooLong) {
            setAiFilesFeedback({ tone: 'error', message: t('workbench.aiImportFilesTooLong', { length: merged.source.length, max: AI_SOURCE_MAX }) })
            return
          }
          const names = files.map(file => file.name)
          const fileList = names.length > 5 ? `${names.slice(0, 5).join(', ')} …` : names.join(', ')
          workbenchAiMemory.source = merged.source
          setAiFilesFeedback({
            tone: 'success',
            message: t('workbench.aiImportFilesAdded', {
              count: files.length,
              files: fileList,
              length: merged.source.length,
              max: AI_SOURCE_MAX,
            }),
          })
          setAiImport(current => current === null ? current : { ...current, source: merged.source, error: null })
        } catch {
          if (readId !== aiFileReadSeqRef.current) return
          setAiFilesFeedback({
            tone: 'error',
            message: t('workbench.aiImportFilesFailed'),
          })
        } finally {
          if (readId === aiFileReadSeqRef.current) setAiFilesBusy(false)
        }
      }

      const confirmAiReplace = () => {
        if (aiImport === null || aiImport.pending === null || busy !== null || pending > 0) return
        applyAiImportDraft(aiImport.pending)
      }

      const handleJsonTemplateDownload = () => {
        if (busy !== null) return
        const blob = new Blob([`${JSON.stringify(PERSONA_JSON_TEMPLATE, null, 2)}\n`], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        anchor.href = url
        anchor.download = 'persona-workbench-template.json'
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 0)
        setActionError(null)
        setNotice(t('workbench.jsonTemplateDownloaded'))
      }

      const handleExportJson = () => {
        if (personas.length === 0 || busy !== null || pending > 0) return
        const payload = {
          format: EXPORT_FORMAT,
          version: EXPORT_VERSION,
          exportedAt: new Date().toISOString(),
          personas: personas.map(persona => ({
            name: persona.name,
            userAddress: persona.userAddress,
            selfAddress: persona.selfAddress,
            deviceAddress: persona.deviceAddress,
            identity: persona.identity,
            description: persona.description,
            relationship: persona.relationship,
            characterType: persona.characterType,
            birthday: persona.birthday,
            zodiac: persona.zodiac,
            mbti: persona.mbti,
            background: persona.background,
            speechStyle: persona.speechStyle,
            emotionFeedback: persona.emotionFeedback,
            relationships: Array.isArray(persona.relationships) ? persona.relationships : [],
            voice: persona.voice,
            blockEmoji: persona.blockEmoji === true,
            blockTime: persona.blockTime === true,
            avatar: persona.avatar,
            gender: persona.gender,
            greeting: persona.greeting,
            dialogues: Array.isArray(persona.dialogues) ? persona.dialogues : [],
            tags: Array.isArray(persona.tags) ? persona.tags : [],
            favorite: persona.favorite === true,
            prompt: persona.prompt,
          })),
        }
        const blob = new Blob([`${JSON.stringify(payload, null, 2)}\n`], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const anchor = document.createElement('a')
        const stamp = new Date().toISOString().replace(/[:.]/g, '-')
        anchor.href = url
        anchor.download = `persona-workbench-${stamp}.json`
        document.body.appendChild(anchor)
        anchor.click()
        anchor.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 0)
        setActionError(null)
        setNotice(t('workbench.exported', { count: personas.length }))
      }

      const handleDuplicate = () => {
        if (busy !== null || pending > 0 || creating || selected === undefined) return
        const baseName = draft.name.trim().length > 0 ? draft.name.trim() : selected.name
        const name = uniqueCopyName(baseName, personas, t('workbench.copySuffix'))
        setCreating(true)
        setSelectedId(null)
        setBaseRevision(null)
        setConfirmDelete(false)
        setLeaveTarget(null)
        setActionError(null)
        setQuery('')
        setFavoritesOnly(false)
        setDraft({
          ...draft,
          name,
          birthday: { ...draft.birthday },
          emotionFeedback: normalizeEmotionFeedback(draft.emotionFeedback),
          dialogues: draft.dialogues.map(item => ({ ...item })),
          relationships: draft.relationships.map(item => ({ ...item })),
        })
        setNotice(t('workbench.duplicatedDraft', { name }))
      }

      const handleDeleteClick = () => {
        if (selected === undefined || busy !== null) return
        setLeaveTarget(null)
        setActionError(null)
        setNotice(null)
        setConfirmDelete(true)
      }

      const handleDeleteConfirm = async () => {
        if (selected === undefined || busy !== null) return
        const name = selected.name
        setBusy('delete')
        setActionError(null)
        setNotice(null)
        try {
          const payload = await deletePersona(selected.id)
          setConfirmDelete(false)
          if (payload.personas.length === 0) {
            setCreating(false)
            setSelectedId(null)
            setDraft(EMPTY_DRAFT)
            setBaseRevision(null)
            workbenchDraftMemory.selectedId = null
            workbenchDraftMemory.creating = false
            workbenchDraftMemory.draft = { ...EMPTY_DRAFT }
            workbenchDraftMemory.baseRevision = null
            workbenchDraftMemory.dirty = false
          } else {
            const next = payload.personas[0]
            const nextDraft = draftFromPersona(next)
            setCreating(false)
            setSelectedId(next.id)
            setDraft(nextDraft)
            setBaseRevision(next.revision)
            workbenchDraftMemory.selectedId = next.id
            workbenchDraftMemory.creating = false
            workbenchDraftMemory.draft = nextDraft
            workbenchDraftMemory.baseRevision = next.revision
            workbenchDraftMemory.dirty = false
          }
          setNotice(t('workbench.deleted', { name }))
        } catch (error) {
          setActionError(error)
        } finally {
          setBusy(null)
        }
      }

      const cancelDelete = () => {
        focusDeleteAfterCancelRef.current = true
        setConfirmDelete(false)
      }

      const headerDisabled = status !== 'ready' || busy !== null || pending > 0 || importPreview !== null || aiImport !== null
      const header = h('header', { className: 'pw-heading' },
        h('div', { className: 'pw-headingText' },
          h('h1', null, t('workbench.title')),
          h('p', { className: 'pw-subtitle' }, t('workbench.subtitle'))),
        h('div', { className: 'pw-actions' },
          h('select', {
            className: 'pw-select',
            defaultValue: '',
            disabled: headerDisabled,
            title: t('workbench.templatePick'),
            'aria-label': t('workbench.templatePick'),
            onChange: (event) => {
              const templateId = event.target.value
              event.target.value = ''
              if (templateId !== '') requestTemplate(templateId)
            },
          },
          h('option', { value: '' }, t('workbench.templatePick')),
          TEMPLATES.map(template => h('option', { key: template.id, value: template.id }, template.label(t)))),
          h('button', {
            ref: aiTriggerRef,
            type: 'button',
            className: 'pw-btn pw-btnAccent',
            disabled: headerDisabled,
            title: t('workbench.aiImportTitle'),
            onClick: openAiImport,
          }, t('workbench.aiImport')),
          h('button', {
            type: 'button',
            className: 'pw-btn',
            disabled: headerDisabled,
            title: t('workbench.importProfileTitle'),
            onClick: () => { if (profileInputRef.current !== null) profileInputRef.current.click() },
          }, busy === 'import-profile' ? t('workbench.importProfileBusy') : t('workbench.importProfile')),
          h('button', {
            type: 'button',
            className: 'pw-btn',
            disabled: headerDisabled,
            title: t('workbench.jsonTemplateTitle'),
            onClick: handleJsonTemplateDownload,
          }, t('workbench.jsonTemplate')),
          h('button', {
            type: 'button',
            className: 'pw-btn',
            disabled: headerDisabled,
            title: t('workbench.importTitle'),
            onClick: () => { if (fileInputRef.current !== null) fileInputRef.current.click() },
          }, busy === 'import' ? t('workbench.importing') : t('workbench.import')),
          h('button', {
            type: 'button',
            className: 'pw-btn',
            disabled: headerDisabled || personas.length === 0,
            title: t('workbench.exportTitle'),
            onClick: handleExportJson,
          }, t('workbench.export')),
          h('button', {
            type: 'button',
            className: 'pw-btn pw-btnPrimary',
            disabled: headerDisabled || creating,
            onClick: requestNew,
          }, t('workbench.new')),
          h('input', {
            ref: profileInputRef,
            type: 'file',
            accept: 'application/json,.json,.md,.markdown,.txt,text/plain,text/markdown',
            style: { display: 'none' },
            disabled: headerDisabled,
            onChange: (event) => { void handleProfileFile(event) },
          }),
          h('input', {
            ref: fileInputRef,
            type: 'file',
            accept: 'application/json,.json',
            style: { display: 'none' },
            disabled: headerDisabled,
            onChange: (event) => { void handleImportFile(event) },
          })))

      let body
      if (status === 'loading' || status === 'error') {
        body = h('section', { className: 'pw-card pw-placeholder', role: status === 'error' ? 'alert' : 'status' },
          h('h2', null, status === 'loading' ? t('workbench.loading') : t('workbench.loadError')),
          status === 'error' ? h('p', null, describeError(state.error, t)) : null,
          status === 'error' ? h('button', {
            type: 'button',
            className: 'pw-btn',
            onClick: () => { void retryLoad() },
          }, t('workbench.retry')) : null)
      } else {
        const filtering = query.trim().length > 0 || favoritesOnly
        const listChildren = personas.length === 0
          ? h('div', { className: 'pw-empty' },
            h('div', { className: 'pw-emptyMark' }, h(PersonaGlyph, { size: 32 })),
            h('p', { className: 'pw-emptyTitle' }, t('workbench.emptyTitle')),
            h('p', { className: 'pw-emptyText' }, t('workbench.emptyBody')))
          : filteredPersonas.length === 0
            ? h('div', { className: 'pw-empty' },
              h('div', { className: 'pw-emptyMark' }, h(PersonaGlyph, { size: 32 })),
              h('p', { className: 'pw-emptyTitle' }, t('workbench.noMatchTitle')),
              h('p', { className: 'pw-emptyText' }, t('workbench.noMatchBody')))
            : h('div', { className: 'pw-list' }, filteredPersonas.map(persona => {
            const isSelected = !creating && selectedId === persona.id
            const summary = persona.description.length > 0
              ? persona.description
              : persona.identity.length > 0
                ? persona.identity
                : persona.prompt.replace(/\s+/g, ' ').slice(0, 80)
            const tags = Array.isArray(persona.tags) ? persona.tags : []
            const tagSummary = tags.slice(0, 3).join(' · ') + (tags.length > 3 ? ' …' : '')
            const count = usage.get(persona.id) || 0
            return h('button', {
              key: persona.id,
              type: 'button',
              className: isSelected ? 'pw-row pw-rowActive' : 'pw-row',
              'aria-pressed': isSelected,
              disabled: busy !== null || pending > 0 || importPreview !== null || aiImport !== null,
              onClick: () => { requestSelect(persona.id) },
            },
            h('span', { className: 'pw-rowTitle', title: persona.name },
              typeof persona.avatar === 'string' && persona.avatar.length > 0
                ? h('img', { className: 'pw-rowAvatarInline', src: persona.avatar, alt: '', 'aria-hidden': true })
                : null,
              persona.favorite === true ? h('span', { className: 'pw-rowStar', 'aria-hidden': true }, '★ ') : null,
              persona.name),
            h('span', { className: 'pw-rowMeta', title: summary }, summary),
            tags.length > 0 ? h('span', { className: 'pw-rowTags', title: tags.join(', ') }, tagSummary) : null,
            count > 0 ? h('span', { className: 'pw-rowUsage' }, t('workbench.usage', { count })) : null)
          }))

        const listTools = personas.length > 0
          ? h('div', { className: 'pw-listTools' },
            h('input', {
              className: 'pw-input',
              type: 'search',
              value: query,
              placeholder: t('workbench.searchPlaceholder'),
              'aria-label': t('workbench.searchPlaceholder'),
              onChange: (event) => { setQuery(event.target.value) },
            }),
            h('label', { className: 'pw-check' },
              h('input', {
                type: 'checkbox',
                checked: favoritesOnly,
                onChange: (event) => { setFavoritesOnly(event.target.checked) },
              }),
              h('span', null, t('workbench.favoritesOnly'))))
          : null

        const listPane = h('section', { className: 'pw-card pw-listPane', 'aria-label': t('workbench.listTitle') },
          h('div', { className: 'pw-listHeader' },
            h('h2', null, t('workbench.listTitle')),
            h('span', { className: 'pw-count' }, filtering
              ? t('workbench.listCountFiltered', { shown: filteredPersonas.length, total: personas.length })
              : t('workbench.listCount', { count: personas.length }))),
          listTools,
          listChildren)

        let editor
        if (aiImport !== null) {
          const aiBusy = busy === 'ai-import'
          const aiBlocked = busy !== null || pending > 0 || aiFilesBusy
          const aiPending = aiImport.pending
          const aiSourceEmpty = aiImport.source.trim().length === 0
          editor = h('section', {
            className: 'pw-card pw-editor pw-aiImport',
            'aria-label': t('workbench.aiImportTitle'),
            'aria-busy': aiBusy,
            onKeyDown: (event) => {
              if (event.key !== 'Escape') return
              event.stopPropagation()
              if (aiBusy) stopAiImport()
              else if (aiPending !== null) returnToAiSource()
              else closeAiImport()
            },
          },
            h('div', { className: 'pw-editorHeader' },
              h('div', { className: 'pw-aiTitle' },
                h('span', { className: 'pw-aiMark', 'aria-hidden': true }, 'AI'),
                h('h2', null, t('workbench.aiImportTitle')))),
            h('p', { id: 'pw-ai-hint', className: 'pw-hint' }, t('workbench.aiImportHint')),
            aiPending === null
              ? h('div', { className: 'pw-aiBody' },
                h('div', { className: 'pw-field' },
                  h('label', { htmlFor: 'pw-ai-source' },
                    h('span', null, t('workbench.aiImportSourceLabel')),
                    h('span', { className: 'pw-counter' }, `${aiImport.source.length}/${AI_SOURCE_MAX}`)),
                  h('textarea', {
                    id: 'pw-ai-source',
                    className: 'pw-textarea pw-aiSource',
                    disabled: aiBlocked,
                    ref: aiSourceRef,
                    'aria-describedby': 'pw-ai-hint',
                    value: aiImport.source,
                    maxLength: AI_SOURCE_MAX,
                    placeholder: t('workbench.aiImportSourcePlaceholder'),
                    onChange: (event) => {
                      const value = event.target.value
                      workbenchAiMemory.source = value
                      setAiFilesFeedback(null)
                      setAiImport(current => current === null
                        ? current
                        : { ...current, source: value, error: null })
                    },
                  })),
                aiBusy
                  ? h('p', { className: 'pw-hint', role: 'status' }, t('workbench.aiImportProgress'))
                  : null,
                aiFilesBusy
                  ? h('p', { className: 'pw-hint', role: 'status' }, t('workbench.aiImportPickingFiles'))
                  : null,
                aiImport.error !== null
                  ? h('div', { className: 'pw-alert', role: 'alert' }, describeError(aiImport.error, t))
                  : null,
                aiFilesFeedback !== null
                  ? aiFilesFeedback.tone === 'error'
                    ? h('div', { className: 'pw-alert', role: 'alert' }, aiFilesFeedback.message)
                    : h('p', { className: 'pw-hint', role: 'status' }, aiFilesFeedback.message)
                  : null,
                h('div', { className: 'pw-actions' },
                  h('button', {
                    type: 'button',
                    className: 'pw-btn pw-btnPrimary',
                    disabled: aiBlocked || aiSourceEmpty,
                    onClick: () => { void startAiImport() },
                  }, aiBusy ? t('workbench.aiImporting') : t('workbench.aiImportStart')),
                  h('button', {
                    type: 'button',
                    className: 'pw-btn',
                    disabled: aiBlocked,
                    title: t('workbench.aiImportPickFilesTitle'),
                    onClick: () => {
                      if (aiFileInputRef.current !== null) aiFileInputRef.current.click()
                    },
                  }, t('workbench.aiImportPickFiles')),
                  h('input', {
                    ref: aiFileInputRef,
                    type: 'file',
                    multiple: true,
                    accept: 'application/json,.json,.md,.markdown,.txt,text/plain,text/markdown',
                    style: { display: 'none' },
                    disabled: aiBlocked,
                    onChange: (event) => { void handleAiFiles(event) },
                  }),
                  h('button', {
                    ref: aiStopRef,
                    type: 'button',
                    className: 'pw-btn',
                    onClick: aiBusy ? stopAiImport : closeAiImport,
                  }, aiBusy ? t('workbench.aiImportStop') : t('workbench.cancel'))))
              : h('div', { className: 'pw-aiBody' },
                h('div', { className: 'pw-aiConfirm' },
                  h('p', { className: 'pw-aiLead' }, t('workbench.aiImportPending', { count: aiPending.filledFields.length })),
                  dirty
                    ? h('p', { className: 'pw-hint' }, t('workbench.aiImportDirtyNotice'))
                    : null,
                  Array.isArray(aiPending.issues) && aiPending.issues.length > 0
                    ? h('div', { className: 'pw-aiIssues', role: 'status' },
                      aiPending.issues.map((issue, index) => h('p', { key: index }, issue)))
                    : null,
                  h('div', { className: 'pw-actions' },
                    h('button', {
                      ref: aiConfirmRef,
                      type: 'button',
                      className: 'pw-btn pw-btnPrimary',
                      disabled: aiBlocked,
                      onClick: confirmAiReplace,
                    }, dirty ? t('workbench.aiImportReplace') : t('workbench.aiImportContinue')),
                    h('button', {
                      type: 'button',
                      className: 'pw-btn',
                      onClick: returnToAiSource,
                    }, t('workbench.aiImportBack'))))))
        } else if (importPreview !== null) {
          const previewLocked = busy !== null || pending > 0 || previewReplaceConfirm
          const previewSelectedDraft = draftFromImportPreview(importPreview)
          const selectedCount = Object.values(importPreview.included).filter(included => included === true).length
          const recognizedCount = Object.keys(importPreview.included).length
          const fieldDefinitions = IMPORT_FIELD_DEFS.filter(definition =>
            Object.prototype.hasOwnProperty.call(importPreview.included, definition.field))
          const missingRequired = IMPORT_FIELD_DEFS
            .filter(definition => definition.required === true
              && (typeof previewSelectedDraft[definition.field] !== 'string'
                || previewSelectedDraft[definition.field].trim().length === 0))
            .map(definition => t(definition.label))
          const applyDisabled = previewLocked || selectedCount === 0

          editor = h('section', {
            className: 'pw-card pw-editor pw-importPreview',
            'aria-label': t('workbench.importPreviewTitle'),
          },
            h('div', { className: 'pw-editorHeader' },
              h('div', null,
                h('h2', null, t('workbench.importPreviewTitle')),
                h('span', { className: 'pw-importPreviewFile' }, t('workbench.importPreviewFile', { name: importPreview.fileName }))),
              h('span', { className: 'pw-importPreviewCount' }, t('workbench.importPreviewCount', { count: recognizedCount, selected: selectedCount }))),
            h('p', { className: 'pw-hint' }, t('workbench.importPreviewHint')),
            missingRequired.length > 0
              ? h('div', { className: 'pw-callout' },
                h('p', null, t('workbench.importPreviewMissing', { fields: missingRequired.join(', ') })))
              : null,
            h('div', { className: 'pw-importFields' },
              fieldDefinitions.map(definition => h(ImportPreviewField, {
                key: definition.field,
                definition,
                draft: importPreview.draft,
                included: importPreview.included[definition.field] === true,
                locked: previewLocked,
                t,
                onToggle: toggleImportField,
                onChange: updateImportPreviewField,
                onDialogueChange: updateImportDialogue,
                onAddDialogue: addImportDialogue,
                onRemoveDialogue: removeImportDialogue,
              }))),
            previewReplaceConfirm
              ? h('div', { className: 'pw-callout', role: 'group', 'aria-label': t('workbench.importPreviewDirty') },
                h('p', null, t('workbench.importPreviewDirty')),
                h('div', { className: 'pw-actions' },
                  h('button', {
                    type: 'button',
                    className: 'pw-btn pw-btnPrimary',
                    disabled: busy !== null || pending > 0,
                    onClick: confirmReplaceImport,
                  }, t('workbench.importPreviewReplace')),
                  h('button', {
                    type: 'button',
                    className: 'pw-btn',
                    disabled: busy !== null || pending > 0,
                    onClick: () => { setPreviewReplaceConfirm(false) },
                  }, t('workbench.importPreviewBack'))))
              : h('div', { className: 'pw-actions' },
                h('button', {
                  type: 'button',
                  className: 'pw-btn pw-btnPrimary',
                  disabled: applyDisabled,
                  onClick: applyImportPreview,
                }, t('workbench.importPreviewApply')),
                h('button', {
                  type: 'button',
                  className: 'pw-btn',
                  disabled: busy !== null || pending > 0,
                  onClick: cancelImportPreview,
                }, t('workbench.importPreviewCancel')))
          )
        } else if (creating || selected !== undefined) {
          const title = creating ? t('workbench.newTitle') : t('workbench.editTitle')
          const locked = busy !== null || pending > 0
          const requiredFieldsReady = draft.name.trim().length > 0
            && draft.userAddress.trim().length > 0
            && draft.prompt.trim().length > 0
          const canSave = !locked && dirty && requiredFieldsReady
          const canPreview = !locked && requiredFieldsReady
          const editorChildren = []
          const coreFields = []
          const profileFields = []
          const detailFields = []
          const relationsFields = []
          const dialogueFields = []
          const guardFields = []
          const metaFields = []
          const clearFieldMessages = () => {
            setNotice(null)
            setActionError(null)
            setLeaveTarget(null)
          }

          if (leaveTarget !== null) {
            editorChildren.push(h('div', { key: 'leave', className: 'pw-callout' },
              h('div', null,
                h('strong', null, t('workbench.leaveTitle')),
                h('p', null, t('workbench.leaveBody'))),
              h('div', { className: 'pw-actions' },
                h('button', { type: 'button', className: 'pw-btn pw-btnPrimary', onClick: applyLeave }, t('workbench.leaveDiscard')),
                h('button', { type: 'button', className: 'pw-btn', onClick: () => { setLeaveTarget(null) } }, t('workbench.leaveStay')))))
          }

          if (actionError !== null) {
            editorChildren.push(h('div', { key: 'error', className: 'pw-alert', role: 'alert' }, describeError(actionError, t)))
          }

          if (notice !== null) {
            editorChildren.push(h('div', { key: 'notice', className: 'pw-notice', role: 'status' }, notice))
          }

          coreFields.push(h('div', { key: 'name', className: 'pw-field' },
            h('label', { htmlFor: 'pw-name' },
              h('span', null,
                t('workbench.nameLabel'),
                h('span', { className: 'pw-required', title: t('workbench.required'), 'aria-hidden': true }, '*')),
              h('span', { className: 'pw-counter' }, `${draft.name.length}/${LIMITS.name}`)),
            h('input', {
              id: 'pw-name',
              className: 'pw-input',
              'aria-required': true,
              disabled: locked,
              value: draft.name,
              maxLength: LIMITS.name,
              placeholder: t('workbench.namePlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, name: event.target.value }))
              },
            })))

          coreFields.push(h('div', { key: 'userAddress', className: 'pw-field' },
            h('label', { htmlFor: 'pw-user-address' },
              h('span', null,
                t('workbench.userAddressLabel'),
                h('span', { className: 'pw-required', title: t('workbench.required'), 'aria-hidden': true }, '*')),
              h('span', { className: 'pw-counter' }, `${draft.userAddress.length}/${LIMITS.userAddress}`)),
            h('input', {
              id: 'pw-user-address',
              className: 'pw-input',
              'aria-required': true,
              disabled: locked,
              value: draft.userAddress,
              maxLength: LIMITS.userAddress,
              placeholder: t('workbench.userAddressPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, userAddress: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.userAddressHint'))))

          relationsFields.push(h('div', { key: 'selfAddress', className: 'pw-field' },
            h('label', { htmlFor: 'pw-self-address' },
              h('span', null, t('workbench.selfAddressLabel')),
              h('span', { className: 'pw-counter' }, `${draft.selfAddress.length}/${LIMITS.selfAddress}`)),
            h('input', {
              id: 'pw-self-address',
              className: 'pw-input',
              disabled: locked,
              value: draft.selfAddress,
              maxLength: LIMITS.selfAddress,
              placeholder: t('workbench.selfAddressPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, selfAddress: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.selfAddressHint'))))

          relationsFields.push(h('div', { key: 'deviceAddress', className: 'pw-field' },
            h('label', { htmlFor: 'pw-device-address' },
              h('span', null, t('workbench.deviceAddressLabel')),
              h('span', { className: 'pw-counter' }, `${draft.deviceAddress.length}/${LIMITS.deviceAddress}`)),
            h('input', {
              id: 'pw-device-address',
              className: 'pw-input',
              disabled: locked,
              value: draft.deviceAddress,
              maxLength: LIMITS.deviceAddress,
              placeholder: t('workbench.deviceAddressPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, deviceAddress: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.deviceAddressHint'))))

          profileFields.push(h('div', { key: 'avatar', className: 'pw-field' },
            h('label', { htmlFor: 'pw-avatar-file' },
              h('span', null, t('workbench.avatarLabel'))),
            h('div', { className: 'pw-avatarRow' },
              draft.avatar.length > 0
                ? h('img', { className: 'pw-avatarImage', src: draft.avatar, alt: t('workbench.avatarLabel') })
                : h('div', { className: 'pw-avatarPlaceholder', 'aria-hidden': true }, h(PersonaGlyph, { size: 36 })),
              h('div', { className: 'pw-actions' },
                h('button', {
                  type: 'button',
                  className: 'pw-btn',
                  disabled: locked,
                  onClick: () => { if (avatarInputRef.current !== null) avatarInputRef.current.click() },
                }, draft.avatar.length > 0 ? t('workbench.avatarReplace') : t('workbench.avatarChoose')),
                draft.avatar.length > 0
                  ? h('button', {
                    type: 'button',
                    className: 'pw-btn pw-btnDanger',
                    disabled: locked,
                    onClick: () => {
                      clearFieldMessages()
                      setDraft(current => ({ ...current, avatar: '' }))
                    },
                  }, t('workbench.avatarRemove'))
                  : null)),
            h('input', {
              ref: avatarInputRef,
              id: 'pw-avatar-file',
              type: 'file',
              accept: 'image/png,image/jpeg,image/webp,image/gif',
              style: { display: 'none' },
              disabled: locked,
              onChange: (event) => { void handleAvatarFile(event) },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.avatarHint'))))

          profileFields.push(h('div', { key: 'gender', className: 'pw-field' },
            h('label', { htmlFor: 'pw-gender' },
              h('span', null, t('workbench.genderLabel'))),
            h(OptionCombo, {
              id: 'pw-gender',
              value: draft.gender,
              options: GENDER_OPTIONS,
              placeholder: t('workbench.genderPlaceholder'),
              maxLength: LIMITS.gender,
              disabled: locked,
              t,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, gender: value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.genderHint'))))

          relationsFields.unshift(h('div', { key: 'relationship', className: 'pw-field' },
            h('label', { htmlFor: 'pw-relationship' },
              h('span', null, t('workbench.relationshipLabel'))),
            h(OptionCombo, {
              id: 'pw-relationship',
              value: draft.relationship,
              options: RELATIONSHIP_OPTIONS,
              placeholder: t('workbench.relationshipPlaceholder'),
              maxLength: LIMITS.relationship,
              disabled: locked,
              t,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, relationship: value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.relationshipHint'))))

          relationsFields.splice(1, 0, h('div', { key: 'relationships', className: 'pw-field' },
            h('label', null,
              h('span', null, t('workbench.relationshipNetworkLabel')),
              h('span', { className: 'pw-counter' }, `${draft.relationships.length}/${LIMITS.relationshipCount}`)),
            h('p', { className: 'pw-hint' }, t('workbench.relationshipNetworkHint')),
            h(RelationshipEditor, {
              value: draft.relationships,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, relationships: value }))
              },
              disabled: locked,
              t,
              idPrefix: 'pw-relationship',
            })))

          profileFields.push(h('div', { key: 'characterType', className: 'pw-field' },
            h('label', { htmlFor: 'pw-character-type' },
              h('span', null, t('workbench.characterTypeLabel'))),
            h(OptionCombo, {
              id: 'pw-character-type',
              value: draft.characterType,
              options: CHARACTER_TYPE_OPTIONS,
              placeholder: t('workbench.characterTypePlaceholder'),
              maxLength: LIMITS.characterType,
              disabled: locked,
              t,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, characterType: value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.characterTypeHint'))))

          profileFields.push(h('div', { key: 'identity', className: 'pw-field' },
            h('label', { htmlFor: 'pw-identity' },
              h('span', null, t('workbench.identityLabel')),
              h('span', { className: 'pw-counter' }, `${draft.identity.length}/${LIMITS.identity}`)),
            h('input', {
              id: 'pw-identity',
              className: 'pw-input',
              disabled: locked,
              value: draft.identity,
              maxLength: LIMITS.identity,
              placeholder: t('workbench.identityPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, identity: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.identityHint'))))

          detailFields.push(h('div', { key: 'description', className: 'pw-field' },
            h('label', { htmlFor: 'pw-description' },
              h('span', null, t('workbench.descriptionLabel')),
              h('span', { className: 'pw-counter' }, `${draft.description.length}/${LIMITS.description}`)),
            h('input', {
              id: 'pw-description',
              className: 'pw-input',
              disabled: locked,
              value: draft.description,
              maxLength: LIMITS.description,
              placeholder: t('workbench.descriptionPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, description: event.target.value }))
              },
            })))

          const birthdayIssue = birthdayError(draft.birthday)
          const zodiac = birthdayIssue === null ? zodiacForBirthday(draft.birthday) : ''

          detailFields.push(h('div', { key: 'birthday', className: 'pw-field' },
            h('label', { htmlFor: 'pw-birthday-year' },
              h('span', null, t('workbench.birthdayLabel'))),
            h(BirthdayEditor, {
              value: draft.birthday,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, birthday: value }))
              },
              disabled: locked,
              t,
              idPrefix: 'pw-birthday',
            }),
            h('p', { className: 'pw-hint' }, t('workbench.birthdayHint'))))

          detailFields.push(h('div', { key: 'zodiac', className: 'pw-field' },
            h('label', { htmlFor: 'pw-zodiac' },
              h('span', null, t('workbench.zodiacLabel'))),
            h('input', {
              id: 'pw-zodiac',
              className: 'pw-input pw-inputReadOnly',
              readOnly: true,
              disabled: locked,
              value: zodiac.length > 0 ? optionDisplayText(zodiac, ZODIAC_OPTIONS, t) : '',
              placeholder: t('workbench.zodiacPlaceholder'),
              'aria-readonly': true,
            }),
            h('p', { className: 'pw-hint' }, t('workbench.zodiacHint'))))

          detailFields.push(h('div', { key: 'mbti', className: 'pw-field' },
            h('label', { htmlFor: 'pw-mbti' },
              h('span', null, t('workbench.mbtiLabel')),
              h('span', { className: 'pw-counter' }, `${draft.mbti.length}/${LIMITS.mbti}`)),
            h('input', {
              id: 'pw-mbti',
              className: 'pw-input',
              disabled: locked,
              value: draft.mbti,
              maxLength: LIMITS.mbti,
              placeholder: t('workbench.mbtiPlaceholder'),
              onChange: (event) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, mbti: event.target.value }))
              },
            })))

          detailFields.push(h('div', { key: 'background', className: 'pw-field' },
            h('label', { htmlFor: 'pw-background' },
              h('span', null, t('workbench.backgroundLabel')),
              h('span', { className: 'pw-counter' }, `${draft.background.length}/${LIMITS.background}`)),
            h('textarea', {
              id: 'pw-background',
              className: 'pw-textarea',
              disabled: locked,
              value: draft.background,
              maxLength: LIMITS.background,
              placeholder: t('workbench.backgroundPlaceholder'),
              onChange: (event) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, background: event.target.value }))
              },
            })))

          dialogueFields.push(h('div', { key: 'greeting', className: 'pw-field' },
            h('label', { htmlFor: 'pw-greeting' },
              h('span', null, t('workbench.greetingLabel')),
              h('span', { className: 'pw-counter' }, `${draft.greeting.length}/${LIMITS.greeting}`)),
            h('textarea', {
              id: 'pw-greeting',
              className: 'pw-textarea pw-textareaShort',
              disabled: locked,
              value: draft.greeting,
              maxLength: LIMITS.greeting,
              placeholder: t('workbench.greetingPlaceholder'),
              onChange: (event) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, greeting: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.greetingHint'))))

          const dialogueRows = draft.dialogues.map((dialogue, index) => h('div', { key: index, className: 'pw-dialogueRow' },
            h('div', { className: 'pw-dialogueColumn' },
              h('label', { htmlFor: `pw-dialogue-q-${index}` }, `Q${index + 1}`),
              h('textarea', {
                id: `pw-dialogue-q-${index}`,
                className: 'pw-textarea pw-textareaShort',
                disabled: locked,
                value: dialogue.question,
                maxLength: LIMITS.dialogueLength,
                placeholder: t('workbench.dialogueQuestionPlaceholder'),
                onChange: (event) => {
                  clearFieldMessages()
                  setDraft(current => ({
                    ...current,
                    dialogues: current.dialogues.map((item, itemIndex) => itemIndex === index
                      ? { ...item, question: event.target.value }
                      : item),
                  }))
                },
              })),
            h('div', { className: 'pw-dialogueColumn' },
              h('label', { htmlFor: `pw-dialogue-a-${index}` }, `A${index + 1}`),
              h('textarea', {
                id: `pw-dialogue-a-${index}`,
                className: 'pw-textarea pw-textareaShort',
                disabled: locked,
                value: dialogue.answer,
                maxLength: LIMITS.dialogueLength,
                placeholder: t('workbench.dialogueAnswerPlaceholder'),
                onChange: (event) => {
                  clearFieldMessages()
                  setDraft(current => ({
                    ...current,
                    dialogues: current.dialogues.map((item, itemIndex) => itemIndex === index
                      ? { ...item, answer: event.target.value }
                      : item),
                  }))
                },
              })),
            h('button', {
              type: 'button',
              className: 'pw-btn pw-btnDanger pw-dialogueRemove',
              disabled: locked,
              onClick: () => {
                clearFieldMessages()
                setDraft(current => ({
                  ...current,
                  dialogues: current.dialogues.filter((_, itemIndex) => itemIndex !== index),
                }))
              },
            }, t('workbench.removeDialogue'))))

          dialogueFields.push(h('div', { key: 'dialogues', className: 'pw-field' },
            h('label', null,
              h('span', null, t('workbench.dialoguesLabel')),
              h('span', { className: 'pw-counter' }, `${draft.dialogues.length}/${LIMITS.dialogueCount}`)),
            h('p', { className: 'pw-hint' }, t('workbench.dialoguesHint')),
            h('div', { className: 'pw-dialogueList' }, dialogueRows),
            h('div', { className: 'pw-actions' },
              h('button', {
                type: 'button',
                className: 'pw-btn',
                disabled: locked || draft.dialogues.length >= LIMITS.dialogueCount,
                onClick: () => {
                  clearFieldMessages()
                  setDraft(current => ({
                    ...current,
                    dialogues: [...current.dialogues, { question: '', answer: '' }],
                  }))
                },
              }, t('workbench.addDialogue')))))

          dialogueFields.push(h('div', { key: 'speechStyle', className: 'pw-field' },
            h('label', { htmlFor: 'pw-speech-style' },
              h('span', null, t('workbench.speechStyleLabel')),
              h('span', { className: 'pw-counter' }, `${draft.speechStyle.length}/${LIMITS.speechStyle}`)),
            h('textarea', {
              id: 'pw-speech-style',
              className: 'pw-textarea pw-textareaShort',
              disabled: locked,
              value: draft.speechStyle,
              maxLength: LIMITS.speechStyle,
              placeholder: t('workbench.speechStylePlaceholder'),
              onChange: (event) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, speechStyle: event.target.value }))
              },
            })))

          dialogueFields.push(h('div', { key: 'emotionFeedback', className: 'pw-field' },
            h('label', null,
              h('span', null, t('workbench.emotionFeedbackLabel'))),
            h('p', { className: 'pw-hint' }, t('workbench.emotionFeedbackHint')),
            h(EmotionFeedbackEditor, {
              value: draft.emotionFeedback,
              onChange: (value) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, emotionFeedback: value }))
              },
              disabled: locked,
              t,
              idPrefix: 'pw-emotion',
            })))

          const voiceOptions = [...voiceCatalog.voices]
          if (draft.voice.length > 0 && !voiceOptions.includes(draft.voice)) voiceOptions.push(draft.voice)
          const voiceHint = voiceCatalog.status === 'error'
            ? t('workbench.voiceLoadError')
            : voiceCatalog.status === 'ready' && voiceOptions.length === 0
              ? t('workbench.voiceUnavailable')
              : t('workbench.voiceHint')
          dialogueFields.push(h('div', { key: 'voice', className: 'pw-field' },
            h('label', { htmlFor: 'pw-voice' },
              h('span', null, t('workbench.voiceLabel'))),
            h('select', {
              id: 'pw-voice',
              className: 'pw-input',
              disabled: locked || voiceOptions.length === 0,
              value: draft.voice,
              onChange: (event) => {
                clearFieldMessages()
                setDraft(current => ({ ...current, voice: event.target.value }))
              },
            },
            h('option', { value: '' }, t('workbench.voiceUnset')),
            voiceOptions.map(voice => h('option', { key: voice, value: voice }, voice))),
            h('p', { className: 'pw-hint' }, voiceHint),
            voiceCatalog.status === 'ready' && voiceCatalog.providerName.length > 0
              ? h('p', { className: 'pw-hint' }, t('workbench.voiceProvider', { provider: voiceCatalog.providerName }))
              : null))

          guardFields.push(h('div', { key: 'blockEmoji', className: 'pw-field' },
            h('label', { className: 'pw-check', htmlFor: 'pw-block-emoji' },
              h('input', {
                id: 'pw-block-emoji',
                type: 'checkbox',
                disabled: locked,
                checked: draft.blockEmoji,
                onChange: (event) => {
                  clearFieldMessages()
                  setDraft(current => ({ ...current, blockEmoji: event.target.checked }))
                },
              }),
              h('span', null, t('workbench.blockEmojiLabel'))),
            h('p', { className: 'pw-hint' }, t('workbench.blockEmojiHint'))))

          guardFields.push(h('div', { key: 'blockTime', className: 'pw-field' },
            h('label', { className: 'pw-check', htmlFor: 'pw-block-time' },
              h('input', {
                id: 'pw-block-time',
                type: 'checkbox',
                disabled: locked,
                checked: draft.blockTime,
                onChange: (event) => {
                  clearFieldMessages()
                  setDraft(current => ({ ...current, blockTime: event.target.checked }))
                },
              }),
              h('span', null, t('workbench.blockTimeLabel'))),
            h('p', { className: 'pw-hint' }, t('workbench.blockTimeHint'))))

          metaFields.push(h('div', { key: 'tags', className: 'pw-field' },
            h('label', { htmlFor: 'pw-tags' },
              h('span', null, t('workbench.tagsLabel')),
              h('span', { className: 'pw-counter' }, `${parseTagsText(draft.tagsText).length}/${LIMITS.tagCount}`)),
            h('input', {
              id: 'pw-tags',
              className: 'pw-input',
              disabled: locked,
              value: draft.tagsText,
              placeholder: t('workbench.tagsPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, tagsText: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.tagsHint', { count: LIMITS.tagCount, length: LIMITS.tagLength }))))

          metaFields.push(h('div', { key: 'favorite', className: 'pw-field' },
            h('label', { className: 'pw-check', htmlFor: 'pw-favorite' },
              h('input', {
                id: 'pw-favorite',
                type: 'checkbox',
                disabled: locked,
                checked: draft.favorite,
                onChange: (event) => {
                  setNotice(null)
                  setActionError(null)
                  setLeaveTarget(null)
                  setDraft(current => ({ ...current, favorite: event.target.checked }))
                },
              }),
              h('span', null, t('workbench.favoriteLabel'))),
            h('p', { className: 'pw-hint' }, t('workbench.favoriteHint'))))

          coreFields.push(h('div', { key: 'prompt', className: 'pw-field' },
            h('label', { htmlFor: 'pw-prompt' },
              h('span', null,
                t('workbench.promptLabel'),
                h('span', { className: 'pw-required', title: t('workbench.required'), 'aria-hidden': true }, '*')),
              h('span', { className: 'pw-counter' }, `${draft.prompt.length}/${LIMITS.prompt}`)),
            h('textarea', {
              id: 'pw-prompt',
              className: 'pw-textarea',
              'aria-required': true,
              disabled: locked,
              value: draft.prompt,
              maxLength: LIMITS.prompt,
              placeholder: t('workbench.promptPlaceholder'),
              onChange: (event) => {
                setNotice(null)
                setActionError(null)
                setLeaveTarget(null)
                setDraft(current => ({ ...current, prompt: event.target.value }))
              },
            }),
            h('p', { className: 'pw-hint' }, t('workbench.promptHint'))))

          const optionalFilledCount = [
            draft.avatar.length > 0,
            draft.gender.length > 0 && draft.gender !== 'undisclosed',
            draft.identity.trim().length > 0,
            draft.description.trim().length > 0,
            draft.relationship.length > 0,
            draft.characterType.length > 0,
            draft.birthday.year.trim().length > 0 || draft.birthday.month.length > 0 || draft.birthday.day.length > 0,
            zodiac.length > 0,
            draft.mbti.trim().length > 0,
            draft.background.trim().length > 0,
            draft.speechStyle.trim().length > 0,
            emotionFeedbackFilled(draft.emotionFeedback),
            draft.relationships.some(item => item.name.trim().length > 0 || item.alias.trim().length > 0 || item.relation.trim().length > 0 || item.detail.trim().length > 0),
            draft.selfAddress.trim().length > 0,
            draft.deviceAddress.trim().length > 0,
            parseTagsText(draft.tagsText).length > 0,
            draft.favorite,
            draft.greeting.trim().length > 0,
            draft.dialogues.some(item => item.question.trim().length > 0 || item.answer.trim().length > 0),
            draft.voice.length > 0,
            draft.blockEmoji,
            draft.blockTime,
          ].filter(Boolean).length
          editorChildren.push(
            h('section', { key: 'coreSection', className: 'pw-section' },
              h('h3', { className: 'pw-sectionTitle' },
                h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '🧩'),
                h('span', null, t('workbench.sectionCore'))),
              coreFields),
            h('details', { key: 'advancedSection', className: 'pw-advanced' },
              h('summary', { className: 'pw-advancedSummary' },
                h('span', { className: 'pw-chevron', 'aria-hidden': true }, '▸'),
                h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '⚙️'),
                h('span', null, t('workbench.sectionAdvanced')),
                optionalFilledCount > 0
                  ? h('span', { className: 'pw-advancedCount' }, t('workbench.advancedFilled', { count: optionalFilledCount }))
                  : null),
              h('div', { className: 'pw-advancedBody' },
                h('section', { key: 'profileGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '👤'),
                    h('span', null, t('workbench.sectionProfile'))),
                  profileFields),
                h('section', { key: 'detailGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '📋'),
                    h('span', null, t('workbench.sectionDetails'))),
                  detailFields),
                h('section', { key: 'relationsGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '🤝'),
                    h('span', null, t('workbench.sectionRelations'))),
                  relationsFields),
                h('section', { key: 'dialogueGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '💬'),
                    h('span', null, t('workbench.sectionDialogue'))),
                  dialogueFields),
                h('section', { key: 'guardGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '🚫'),
                    h('span', null, t('workbench.sectionGuards'))),
                  guardFields),
                h('section', { key: 'metaGroup', className: 'pw-advancedGroup' },
                  h('h4', { className: 'pw-subsectionTitle' },
                    h('span', { className: 'pw-sectionIcon', 'aria-hidden': true }, '🏷️'),
                    h('span', null, t('workbench.sectionMeta'))),
                  metaFields))))

          if (previewText !== null) {
            editorChildren.push(h('div', { key: 'previewPanel', className: 'pw-preview', role: 'region', 'aria-label': t('workbench.previewTitle') },
              h('div', { className: 'pw-previewHeader' },
                h('h3', null, t('workbench.previewTitle')),
                h('button', {
                  type: 'button',
                  className: 'pw-link',
                  disabled: locked,
                  onClick: () => { setPreviewText(null) },
                }, t('workbench.previewClose'))),
              h('pre', { className: 'pw-previewBody' }, previewText),
              h('p', { className: 'pw-hint' }, t('workbench.previewHint'))))
          }

          if (confirmDelete && !creating && selected !== undefined) {
            editorChildren.push(h('div', {
              key: 'deleteConfirm',
              className: 'pw-callout',
              role: 'group',
              'aria-label': t('workbench.confirmDelete'),
              onKeyDown: (event) => {
                if (event.key !== 'Escape') return
                event.stopPropagation()
                cancelDelete()
              },
            },
              h('p', null, t('workbench.deleteConfirm', { name: selected.name })),
              dirty ? h('p', null, t('workbench.deleteConfirmDirty')) : null,
              h('div', { className: 'pw-actions' },
                h('button', {
                  type: 'button',
                  className: 'pw-btn pw-btnDanger',
                  disabled: locked,
                  onClick: () => { void handleDeleteConfirm() },
                }, busy === 'delete' ? t('workbench.deleting') : t('workbench.confirmDelete')),
                h('button', {
                  ref: confirmCancelRef,
                  type: 'button',
                  className: 'pw-btn',
                  disabled: locked,
                  onClick: cancelDelete,
                }, t('workbench.cancel')))))
          } else {
            const actions = [
              h('button', {
                key: 'save',
                type: 'button',
                className: 'pw-btn pw-btnPrimary',
                disabled: !canSave,
                onClick: () => { void handleSave() },
              }, busy === 'save' ? t('workbench.saving') : t('workbench.save')),
              h('button', {
                key: 'preview',
                type: 'button',
                className: 'pw-btn',
                disabled: !canPreview,
                onClick: () => { void handlePreview() },
              }, busy === 'preview' ? t('workbench.previewing') : t('workbench.preview')),
              h('button', {
                key: 'discard',
                type: 'button',
                className: 'pw-btn',
                disabled: locked || (!dirty && !creating),
                onClick: discard,
              }, creating ? t('workbench.cancel') : t('workbench.discard')),
            ]
            if (!creating) {
              actions.push(h('button', {
                key: 'duplicate',
                type: 'button',
                className: 'pw-btn',
                disabled: locked,
                onClick: handleDuplicate,
              }, t('workbench.duplicate')))
              actions.push(h('button', {
                key: 'delete',
                ref: deleteButtonRef,
                type: 'button',
                className: 'pw-btn pw-btnDanger',
                disabled: locked,
                onClick: handleDeleteClick,
              }, busy === 'delete' ? t('workbench.deleting') : t('workbench.delete')))
            }
            editorChildren.push(h('div', { key: 'actions', className: 'pw-actions' }, actions))
          }

          editor = h('section', { className: 'pw-card pw-editor', 'aria-label': title },
            h('div', { className: 'pw-editorHeader' },
              h('h2', null, title),
              dirty ? h('span', { className: 'pw-dirty' }, t('workbench.dirty')) : null),
            editorChildren)
        } else {
          editor = personas.length === 0
            ? h('section', { className: 'pw-card pw-placeholder' },
              h('div', { className: 'pw-placeholderIcon' }, h(PersonaGlyph, { size: 56 })),
              h('h2', null, t('workbench.emptyTitle')),
              h('p', null, t('workbench.emptyBody')),
              h('div', { className: 'pw-placeholderActions' },
                h('button', {
                  type: 'button',
                  className: 'pw-btn pw-btnPrimary',
                  disabled: busy !== null || pending > 0,
                  onClick: requestNew,
                }, t('workbench.new')),
                h('button', {
                  type: 'button',
                  className: 'pw-btn pw-btnAccent',
                  disabled: busy !== null || pending > 0,
                  onClick: openAiImport,
                }, t('workbench.aiImport'))))
            : h('section', { className: 'pw-card pw-placeholder' },
              h('div', { className: 'pw-placeholderIcon' }, h(PersonaGlyph, { size: 56 })),
              h('h2', null, t('workbench.emptySelect')),
              h('p', null, t('workbench.emptySelectBody')))
        }

        body = h('div', { className: 'pw-grid' }, listPane, editor)
      }

      const pageMessages = !creating && selected === undefined && (actionError !== null || notice !== null)
        ? h('div', { className: 'pw-pageMessages' },
          actionError !== null ? h('div', { key: 'pageError', className: 'pw-alert', role: 'alert' }, describeError(actionError, t)) : null,
          notice !== null ? h('div', { key: 'pageNotice', className: 'pw-notice', role: 'status' }, notice) : null)
        : null
      return h('div', { className: 'pw-page' },
        h('style', null, CSS),
        h('div', { className: 'pw-scroll' },
          h('div', { className: 'pw-content' }, header, pageMessages, body)))
    }

    function apply(ctx) {
      const store = createWorkbenchStore()
      void store.load()
      ctx.effect(() => () => { store.dispose() }, 'persona-workbench: dispose browser state')
      ctx.effect(() => {
        const onBeforeUnload = (event) => {
          if (!workbenchDraftMemory.dirty) return
          event.preventDefault()
          event.returnValue = ''
        }
        window.addEventListener('beforeunload', onBeforeUnload)
        return () => { window.removeEventListener('beforeunload', onBeforeUnload) }
      }, 'persona-workbench: warn on unsaved draft')
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'persona-workbench: dictionaries')
      const t = ctx.locale.bind(NS)

      ctx.effect(() => {
        const onFocus = () => {
          const current = store.source.getSnapshot()
          if (current.status === 'ready') void store.refresh()
          else if (current.status === 'error') void store.load()
        }
        const onVisibility = () => {
          if (document.visibilityState === 'visible') onFocus()
        }
        window.addEventListener('focus', onFocus)
        document.addEventListener('visibilitychange', onVisibility)
        return () => {
          window.removeEventListener('focus', onFocus)
          document.removeEventListener('visibilitychange', onVisibility)
        }
      }, 'persona-workbench: refresh on focus')

      ctx.effect(() => () => {
        try {
          if (ctx.layout.panelInfo.getSnapshot().activePanelId === PANEL_ID) ctx.layout.selectPanel(null)
        } catch {
          // The layout owner may already be disposing; the panel store also releases missing panels.
        }
      }, 'persona-workbench: leave panel on dispose')

      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 30,
        locale: NS,
        label: () => t('panel.title'),
      }, PersonaPanelIcon))

      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
        inject: () => ({
          hooks: { personaWorkbench: store.source },
          savePersona: store.savePersona,
          previewPersona: store.previewPersona,
          aiImportPersona: store.aiImportPersona,
          importPersonas: store.importPersonas,
          deletePersona: store.deletePersona,
          retryLoad: store.load,
          refreshPersonas: store.refresh,
          clearFocusPersona: store.clearFocusPersona,
        }),
      }, PersonaWorkbenchPage))

      ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
        name: 'conversation.input.dock',
        id: 'persona-workbench',
        order: 15,
        locale: NS,
        inject: sessionId => ({
          hooks: { personaWorkbench: store.source },
          selectPersona: personaId => store.selectPersona(sessionId, personaId),
          retryLoad: store.load,
          openWorkbench: (personaId) => {
            store.focusPersona(personaId)
            ctx.layout.selectPanel(PANEL_ID)
          },
        }),
      }, PersonaToolbar))
    }

    return {
      inject: ['slots', 'locale', 'layout'],
      apply,
      __test: {
        PERSONA_JSON_TEMPLATE,
        buildAiImportPayload,
        mergeAiImportSource,
        aiDraftIssues,
        resolveDraftBaseline,
        dialogueError,
        relationshipNetworkError,
        zodiacForBirthday,
        parseAiImportResponse,
        parseProfileJson,
        parseProfileText,
        draftFromImportPreview,
        createWorkbenchStore,
      },
    }
  },
})
