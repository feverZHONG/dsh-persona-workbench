// Shared Host/Client runtime contract. The Host imports this module; the Client
// build inlines it into client.js after stripping the export keywords.
export const LIMITS = {
  name: 80,
  userAddress: 80,
  selfAddress: 80,
  deviceAddress: 80,
  identity: 240,
  description: 240,
  species: 80,
  title: 120,
  aliases: 300,
  appearance: 1_600,
  gender: 80,
  relationship: 80,
  characterType: 80,
  mbti: 32,
  personalitySurface: 1_600,
  personalityCore: 1_600,
  abilities: 1_600,
  weaknesses: 1_600,
  likes: 1_600,
  dislikes: 1_600,
  background: 8_000,
  speechStyle: 2_000,
  catchphrases: 800,
  emotionCellLength: 500,
  emotionNoteLength: 4_000,
  relationshipCount: 20,
  relationshipFieldLength: 80,
  relationshipDetailLength: 1_000,
  greeting: 2_000,
  prompt: 16_000,
  tagCount: 10,
  tagLength: 32,
  dialogueCount: 20,
  dialogueLength: 1_000,
  avatar: 400_000,
}

export const EXPORT_FORMAT = 'dsh-persona-workbench'
export const EXPORT_VERSION = 8
export const IMPORT_FORMAT = EXPORT_FORMAT
export const IMPORT_VERSION = EXPORT_VERSION
export const MAX_IMPORT_BYTES = 10 * 1024 * 1024
export const AI_SOURCE_MAX = 20_000
export const AI_TIMEOUT_MS = 120_000
export const AVATAR_MAX_BYTES = 256 * 1024
export const AVATAR_DATA_MAX = 400_000
