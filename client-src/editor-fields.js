    function buildEditorTextField(options) {
      const {
        key, id, field, labelKey, placeholderKey, hintKey, limit,
        multiline = false, short = false, required = false,
        draft, locked, t, clearFieldMessages, setDraft,
      } = options
      return h('div', { key, className: 'pw-field' },
        h('label', { htmlFor: id },
          h('span', null,
            t(labelKey),
            required
              ? h('span', { className: 'pw-required', title: t('workbench.required'), 'aria-hidden': true }, '*')
              : null),
          h('span', { className: 'pw-counter' }, `${draft[field].length}/${limit}`)),
        h(multiline ? 'textarea' : 'input', {
          id,
          className: multiline ? (short ? 'pw-textarea pw-textareaShort' : 'pw-textarea') : 'pw-input',
          ...(required ? { 'aria-required': true } : {}),
          disabled: locked,
          value: draft[field],
          maxLength: limit,
          placeholder: t(placeholderKey),
          onChange: (event) => {
            clearFieldMessages()
            setDraft(current => ({ ...current, [field]: event.target.value }))
          },
        }),
        hintKey === undefined ? null : h('p', { className: 'pw-hint' }, t(hintKey)))
    }

    function buildEditorFields({
      draft, setDraft, locked, t, clearFieldMessages, avatarInputRef, handleAvatarFile,
    }) {
      const coreFields = []
      const profileFields = []
      const characterFields = []
      const detailFields = []
      const relationsFields = []
      const dialogueFields = []
      const guardFields = []
      const metaFields = []

      coreFields.push(buildEditorTextField({
        key: 'name',
        id: 'pw-name',
        field: 'name',
        labelKey: 'workbench.nameLabel',
        placeholderKey: 'workbench.namePlaceholder',
        limit: LIMITS.name,
        required: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      coreFields.push(buildEditorTextField({
        key: 'userAddress',
        id: 'pw-user-address',
        field: 'userAddress',
        labelKey: 'workbench.userAddressLabel',
        placeholderKey: 'workbench.userAddressPlaceholder',
        hintKey: 'workbench.userAddressHint',
        limit: LIMITS.userAddress,
        required: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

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

      profileFields.push(buildEditorTextField({
        key: 'species',
        id: 'pw-species',
        field: 'species',
        labelKey: 'workbench.speciesLabel',
        placeholderKey: 'workbench.speciesPlaceholder',
        hintKey: 'workbench.speciesHint',
        limit: LIMITS.species,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      profileFields.push(buildEditorTextField({
        key: 'title',
        id: 'pw-title',
        field: 'title',
        labelKey: 'workbench.titleLabel',
        placeholderKey: 'workbench.titlePlaceholder',
        hintKey: 'workbench.titleHint',
        limit: LIMITS.title,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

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

      profileFields.push(buildEditorTextField({
        key: 'identity',
        id: 'pw-identity',
        field: 'identity',
        labelKey: 'workbench.identityLabel',
        placeholderKey: 'workbench.identityPlaceholder',
        hintKey: 'workbench.identityHint',
        limit: LIMITS.identity,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      profileFields.push(buildEditorTextField({
        key: 'aliases',
        id: 'pw-aliases',
        field: 'aliases',
        labelKey: 'workbench.aliasesLabel',
        placeholderKey: 'workbench.aliasesPlaceholder',
        hintKey: 'workbench.aliasesHint',
        limit: LIMITS.aliases,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      profileFields.push(buildEditorTextField({
        key: 'appearance',
        id: 'pw-appearance',
        field: 'appearance',
        labelKey: 'workbench.appearanceLabel',
        placeholderKey: 'workbench.appearancePlaceholder',
        hintKey: 'workbench.appearanceHint',
        limit: LIMITS.appearance,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      detailFields.push(buildEditorTextField({
        key: 'description',
        id: 'pw-description',
        field: 'description',
        labelKey: 'workbench.descriptionLabel',
        placeholderKey: 'workbench.descriptionPlaceholder',
        limit: LIMITS.description,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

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

      detailFields.push(buildEditorTextField({
        key: 'background',
        id: 'pw-background',
        field: 'background',
        labelKey: 'workbench.backgroundLabel',
        placeholderKey: 'workbench.backgroundPlaceholder',
        limit: LIMITS.background,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'mbti',
        id: 'pw-mbti',
        field: 'mbti',
        labelKey: 'workbench.mbtiLabel',
        placeholderKey: 'workbench.mbtiPlaceholder',
        limit: LIMITS.mbti,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'personalitySurface',
        id: 'pw-personality-surface',
        field: 'personalitySurface',
        labelKey: 'workbench.personalitySurfaceLabel',
        placeholderKey: 'workbench.personalitySurfacePlaceholder',
        hintKey: 'workbench.personalitySurfaceHint',
        limit: LIMITS.personalitySurface,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'personalityCore',
        id: 'pw-personality-core',
        field: 'personalityCore',
        labelKey: 'workbench.personalityCoreLabel',
        placeholderKey: 'workbench.personalityCorePlaceholder',
        hintKey: 'workbench.personalityCoreHint',
        limit: LIMITS.personalityCore,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'abilities',
        id: 'pw-abilities',
        field: 'abilities',
        labelKey: 'workbench.abilitiesLabel',
        placeholderKey: 'workbench.abilitiesPlaceholder',
        hintKey: 'workbench.abilitiesHint',
        limit: LIMITS.abilities,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'weaknesses',
        id: 'pw-weaknesses',
        field: 'weaknesses',
        labelKey: 'workbench.weaknessesLabel',
        placeholderKey: 'workbench.weaknessesPlaceholder',
        hintKey: 'workbench.weaknessesHint',
        limit: LIMITS.weaknesses,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'likes',
        id: 'pw-likes',
        field: 'likes',
        labelKey: 'workbench.likesLabel',
        placeholderKey: 'workbench.likesPlaceholder',
        hintKey: 'workbench.likesHint',
        limit: LIMITS.likes,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      characterFields.push(buildEditorTextField({
        key: 'dislikes',
        id: 'pw-dislikes',
        field: 'dislikes',
        labelKey: 'workbench.dislikesLabel',
        placeholderKey: 'workbench.dislikesPlaceholder',
        hintKey: 'workbench.dislikesHint',
        limit: LIMITS.dislikes,
        multiline: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      relationsFields.push(h('div', { key: 'relationship', className: 'pw-field' },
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

      relationsFields.push(h('div', { key: 'relationships', className: 'pw-field' },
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

      relationsFields.push(buildEditorTextField({
        key: 'selfAddress',
        id: 'pw-self-address',
        field: 'selfAddress',
        labelKey: 'workbench.selfAddressLabel',
        placeholderKey: 'workbench.selfAddressPlaceholder',
        hintKey: 'workbench.selfAddressHint',
        limit: LIMITS.selfAddress,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      relationsFields.push(buildEditorTextField({
        key: 'deviceAddress',
        id: 'pw-device-address',
        field: 'deviceAddress',
        labelKey: 'workbench.deviceAddressLabel',
        placeholderKey: 'workbench.deviceAddressPlaceholder',
        hintKey: 'workbench.deviceAddressHint',
        limit: LIMITS.deviceAddress,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      dialogueFields.push(buildEditorTextField({
        key: 'greeting',
        id: 'pw-greeting',
        field: 'greeting',
        labelKey: 'workbench.greetingLabel',
        placeholderKey: 'workbench.greetingPlaceholder',
        hintKey: 'workbench.greetingHint',
        limit: LIMITS.greeting,
        multiline: true,
        short: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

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

      dialogueFields.push(buildEditorTextField({
        key: 'speechStyle',
        id: 'pw-speech-style',
        field: 'speechStyle',
        labelKey: 'workbench.speechStyleLabel',
        placeholderKey: 'workbench.speechStylePlaceholder',
        limit: LIMITS.speechStyle,
        multiline: true,
        short: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      dialogueFields.push(buildEditorTextField({
        key: 'catchphrases',
        id: 'pw-catchphrases',
        field: 'catchphrases',
        labelKey: 'workbench.catchphrasesLabel',
        placeholderKey: 'workbench.catchphrasesPlaceholder',
        hintKey: 'workbench.catchphrasesHint',
        limit: LIMITS.catchphrases,
        multiline: true,
        short: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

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
            clearFieldMessages()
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
              clearFieldMessages()
              setDraft(current => ({ ...current, favorite: event.target.checked }))
            },
          }),
          h('span', null, t('workbench.favoriteLabel'))),
        h('p', { className: 'pw-hint' }, t('workbench.favoriteHint'))))

      coreFields.push(buildEditorTextField({
        key: 'prompt',
        id: 'pw-prompt',
        field: 'prompt',
        labelKey: 'workbench.promptLabel',
        placeholderKey: 'workbench.promptPlaceholder',
        hintKey: 'workbench.promptHint',
        limit: LIMITS.prompt,
        multiline: true,
        required: true,
        draft,
        locked,
        t,
        clearFieldMessages,
        setDraft,
      }))

      const optionalFilledCount = [
        draft.avatar.length > 0,
        draft.gender.length > 0 && draft.gender !== 'undisclosed',
        draft.identity.trim().length > 0,
        draft.description.trim().length > 0,
        draft.species.trim().length > 0,
        draft.title.trim().length > 0,
        draft.aliases.trim().length > 0,
        draft.appearance.trim().length > 0,
        draft.relationship.length > 0,
        draft.characterType.length > 0,
        draft.birthday.year.trim().length > 0 || draft.birthday.month.length > 0 || draft.birthday.day.length > 0,
        zodiac.length > 0,
        draft.mbti.trim().length > 0,
        draft.personalitySurface.trim().length > 0,
        draft.personalityCore.trim().length > 0,
        draft.abilities.trim().length > 0,
        draft.weaknesses.trim().length > 0,
        draft.likes.trim().length > 0,
        draft.dislikes.trim().length > 0,
        draft.background.trim().length > 0,
        draft.speechStyle.trim().length > 0,
        draft.catchphrases.trim().length > 0,
        emotionFeedbackFilled(draft.emotionFeedback),
        draft.relationships.some(item => item.name.trim().length > 0 || item.alias.trim().length > 0 || item.relation.trim().length > 0 || item.detail.trim().length > 0),
        draft.selfAddress.trim().length > 0,
        draft.deviceAddress.trim().length > 0,
        parseTagsText(draft.tagsText).length > 0,
        draft.favorite,
        draft.greeting.trim().length > 0,
        draft.dialogues.some(item => item.question.trim().length > 0 || item.answer.trim().length > 0),
        draft.blockEmoji,
        draft.blockTime,
      ].filter(Boolean).length

      return {
        coreFields,
        profileFields,
        characterFields,
        detailFields,
        relationsFields,
        dialogueFields,
        guardFields,
        metaFields,
        optionalFilledCount,
      }
    }
