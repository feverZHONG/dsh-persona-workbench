  export function ttsCatalog(ctx) {
    let tts
    try {
      tts = typeof ctx.get === 'function' ? ctx.get('textToSpeech') : undefined
    } catch {
      tts = undefined
    }
    if (tts === undefined || tts === null || typeof tts.snapshot !== 'function') {
      return { providerId: '', providerName: '', voices: [], selectedVoice: '', availability: 'unavailable' }
    }
    try {
      const current = tts.snapshot()
      const provider = Array.isArray(current && current.providers)
        ? current.providers.find(item => item && item.id === current.selected)
        : undefined
      if (provider === undefined) {
        return { providerId: '', providerName: '', voices: [], selectedVoice: '', availability: 'unavailable' }
      }
      return {
        providerId: typeof provider.id === 'string' ? provider.id : '',
        providerName: typeof provider.name === 'string' ? provider.name : '',
        voices: Array.isArray(provider.voices) ? provider.voices.filter(voice => typeof voice === 'string') : [],
        selectedVoice: typeof provider.voice === 'string' ? provider.voice : '',
        availability: provider.availability && typeof provider.availability.phase === 'string'
          ? provider.availability.phase
          : 'unavailable',
      }
    } catch {
      return { providerId: '', providerName: '', voices: [], selectedVoice: '', availability: 'unavailable' }
    }
  }
