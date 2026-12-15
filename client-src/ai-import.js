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
      { field: 'species', label: 'workbench.speciesLabel', kind: 'text', maxLength: LIMITS.species },
      { field: 'title', label: 'workbench.titleLabel', kind: 'text', maxLength: LIMITS.title },
      { field: 'aliases', label: 'workbench.aliasesLabel', kind: 'text', maxLength: LIMITS.aliases },
      { field: 'appearance', label: 'workbench.appearanceLabel', kind: 'textarea', maxLength: LIMITS.appearance },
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
      { field: 'personalitySurface', label: 'workbench.personalitySurfaceLabel', kind: 'textarea', maxLength: LIMITS.personalitySurface },
      { field: 'personalityCore', label: 'workbench.personalityCoreLabel', kind: 'textarea', maxLength: LIMITS.personalityCore },
      { field: 'abilities', label: 'workbench.abilitiesLabel', kind: 'textarea', maxLength: LIMITS.abilities },
      { field: 'weaknesses', label: 'workbench.weaknessesLabel', kind: 'textarea', maxLength: LIMITS.weaknesses },
      { field: 'likes', label: 'workbench.likesLabel', kind: 'textarea', maxLength: LIMITS.likes },
      { field: 'dislikes', label: 'workbench.dislikesLabel', kind: 'textarea', maxLength: LIMITS.dislikes },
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
      { field: 'catchphrases', label: 'workbench.catchphrasesLabel', kind: 'textarea', maxLength: LIMITS.catchphrases },
      { field: 'emotionFeedback', label: 'workbench.emotionFeedbackLabel', kind: 'emotion' },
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
