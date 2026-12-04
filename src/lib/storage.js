export const STORAGE_KEY = 'role_spinner_ai_state_v1'
export const AI_SETTINGS_KEY = 'role_spinner_ai_settings_v1'
export const DEFAULT_MODEL = 'openrouter/free'
export const DEFAULT_REFRESH_HOURS = 24

const VALID_STATUS = ['todo', 'in-progress', 'done']
const VALID_DIFFICULTY = ['easy', 'medium', 'hard']

function normalizeBrief(brief) {
  if (!brief || typeof brief !== 'object') return null
  const strings = (value) =>
    Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean) : null

  const newMaterial = strings(brief.newMaterial)
  const requirements = strings(brief.requirements)
  const acceptanceCriteria = strings(brief.acceptanceCriteria)
  if (
    !brief.title ||
    !newMaterial?.length ||
    !requirements?.length ||
    !acceptanceCriteria?.length
  )
    return null

  const difficulty = String(brief.difficulty || '').toLowerCase()

  return {
    title: String(brief.title),
    difficulty: VALID_DIFFICULTY.includes(difficulty) ? difficulty : 'medium',
    case: String(brief.case || ''),
    newMaterial,
    requirements,
    acceptanceCriteria,
  }
}

export function loadState(initialRoles) {
  const fallback = {
    roles: initialRoles,
    selectedIndex: 0,
    streak: 5,
    xp: 420,
    spinMode: 'random',
    audioEnabled: true,
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.roles)) return fallback

    const roles = initialRoles.map((role) => {
      const saved = parsed.roles.find((item) => item && item.id === role.id)
      if (!saved) return role
      const aiBrief = normalizeBrief(saved.aiBrief)
      const criteriaSource = aiBrief ? aiBrief.acceptanceCriteria : role.acceptanceCriteria
      const savedCriteria = Array.isArray(saved.criteriaDone) ? saved.criteriaDone : null
      return {
        ...role,
        status: VALID_STATUS.includes(saved.status) ? saved.status : role.status,
        reflection: typeof saved.reflection === 'string' ? saved.reflection : role.reflection,
        criteriaDone: criteriaSource.map((_, index) =>
          savedCriteria ? Boolean(savedCriteria[index]) : role.status === 'done',
        ),
        reflectionRewarded:
          saved.reflectionRewarded !== undefined
            ? Boolean(saved.reflectionRewarded)
            : Boolean(saved.reflection || role.reflection),
        aiBrief: aiBrief || null,
        aiMeta: aiBrief && saved.aiMeta ? saved.aiMeta : null,
      }
    })

    return {
      roles,
      selectedIndex: Number.isInteger(parsed.selectedIndex)
        ? Math.min(Math.max(parsed.selectedIndex, 0), roles.length - 1)
        : 0,
      streak: Number.isFinite(parsed.streak) ? parsed.streak : fallback.streak,
      xp: Number.isFinite(parsed.xp) ? parsed.xp : fallback.xp,
      spinMode: parsed.spinMode === 'guided' ? 'guided' : 'random',
      audioEnabled: parsed.audioEnabled !== false,
    }
  } catch (error) {
    console.warn('Could not load saved Role Spinner state:', error)
    return fallback
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        roles: state.roles.map((role) => ({
          id: role.id,
          status: role.status,
          reflection: role.reflection,
          criteriaDone: role.criteriaDone,
          reflectionRewarded: Boolean(role.reflectionRewarded),
          aiBrief: role.aiBrief || null,
          aiMeta: role.aiMeta || null,
        })),
        selectedIndex: state.selectedIndex,
        streak: state.streak,
        xp: state.xp,
        spinMode: state.spinMode,
        audioEnabled: state.audioEnabled,
      }),
    )
  } catch (error) {
    console.warn('Could not save Role Spinner state:', error)
  }
}

export function loadAISettings() {
  const envKey = import.meta.env.VITE_OPENROUTER_API_KEY || ''
  const fallback = {
    apiKey: envKey,
    model: DEFAULT_MODEL,
    autoRefresh: true,
    refreshHours: DEFAULT_REFRESH_HOURS,
    webSearch: false,
  }
  try {
    const raw = localStorage.getItem(AI_SETTINGS_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    const storedModel = typeof parsed.model === 'string' ? parsed.model.trim() : ''
    const refreshHours = Number(parsed.refreshHours)
    return {
      apiKey: typeof parsed.apiKey === 'string' && parsed.apiKey ? parsed.apiKey : envKey,
      model:
        !storedModel || storedModel === 'openrouter/auto' ? DEFAULT_MODEL : storedModel,
      autoRefresh: parsed.autoRefresh !== false,
      refreshHours:
        Number.isFinite(refreshHours) && refreshHours >= 1
          ? Math.min(Math.round(refreshHours), 168)
          : DEFAULT_REFRESH_HOURS,
      webSearch: parsed.webSearch === true,
    }
  } catch {
    return fallback
  }
}

export function saveAISettings(settings) {
  try {
    localStorage.setItem(
      AI_SETTINGS_KEY,
      JSON.stringify({
        apiKey: settings.apiKey || '',
        model: settings.model || DEFAULT_MODEL,
        autoRefresh: settings.autoRefresh !== false,
        refreshHours: settings.refreshHours || DEFAULT_REFRESH_HOURS,
        webSearch: settings.webSearch === true,
      }),
    )
  } catch (error) {
    console.warn('Could not save OpenRouter settings:', error)
  }
}
