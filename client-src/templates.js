    const TEMPLATES = [
      {
        id: 'technical',
        label: t => t('templates.technical.label'),
        draft: t => ({
          name: t('templates.technical.name'),
          userAddress: t('templates.technical.userAddress'),
          identity: t('templates.technical.identity'),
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
