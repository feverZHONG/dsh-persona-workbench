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
