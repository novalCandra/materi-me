import { getIcon } from '../lib/icons.js'

const DIFFICULTY_STYLES = {
  easy: 'bg-blue-50 text-brandBlue border-blue-200',
  medium: 'bg-blue-100 text-brandBlueDark border-blue-300',
  hard: 'bg-red-100 text-brandRedDark border-red-200',
}

const STATUS_STYLES = {
  todo: {
    pill: 'bg-gray-100 text-duoGraySub border-gray-200',
    label: 'To Do',
    button:
      'btn-3d btn-3d-red bg-brandRed hover:bg-[#E03838] text-white shadow-rwb-red',
    buttonLabel: 'Start Project',
  },
  'in-progress': {
    pill: 'bg-blue-100 text-brandBlueDark border-blue-200',
    label: 'In Progress',
    button: 'btn-3d btn-3d-blue bg-brandBlue hover:bg-[#1D4ED8] text-white shadow-rwb-blue',
    buttonLabel: 'Mark Completed',
  },
  done: {
    pill: 'bg-brandRedLight text-brandRedDark border-red-200',
    label: 'Completed 🎉',
    button:
      'btn-3d btn-3d-white bg-white hover:bg-duoSurface text-[#1E293B] border-2 border-duoBorder',
    buttonLabel: 'Reopen Project',
  },
}

function Icon({ name, className, strokeWidth }) {
  const Component = getIcon(name)
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}

function formatGeneratedAt(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

function shortModel(model) {
  if (!model) return 'OpenRouter'
  return model.replace(/^.*\//, '')
}

export default function BriefView({
  role,
  aiLoading,
  aiError,
  hasApiKey,
  autoRefresh,
  refreshHours,
  webSearch,
  onBack,
  onSpinAnother,
  onStatusChange,
  onToggleCriteria,
  onReflectionChange,
  onSaveReflection,
  onGenerateAI,
  onOpenSettings,
}) {
  if (!role) return null

  const isAi = Boolean(role.aiBrief)
  const brief = role.aiBrief || {
    title: role.title,
    difficulty: role.difficulty,
    case: role.case,
    newMaterial: role.newMaterial,
    requirements: role.requirements,
    acceptanceCriteria: role.acceptanceCriteria,
  }
  const criteriaDone = brief.acceptanceCriteria.map((_, index) =>
    Boolean(role.criteriaDone?.[index]),
  )
  const completedCriteria = criteriaDone.filter(Boolean).length
  const status = STATUS_STYLES[role.status] || STATUS_STYLES.todo
  const difficulty = DIFFICULTY_STYLES[brief.difficulty] || DIFFICULTY_STYLES.medium
  const RoleIcon = getIcon(role.icon)
  const refreshWindow = Number(refreshHours) || 24
  const generatedAt = role.aiMeta?.generatedAt
    ? new Date(role.aiMeta.generatedAt).getTime()
    : 0
  const isStale =
    !isAi || !generatedAt || Date.now() - generatedAt > refreshWindow * 60 * 60 * 1000

  return (
    <section className="w-full flex-1">
      <div className="mx-auto max-w-4xl space-y-5 sm:space-y-6">
        <div className="flex flex-col gap-4 rounded-3xl border-2 border-duoBorder bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBack}
              className="focus-ring flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-2 border-duoBorder bg-duoSurface text-duoGraySub transition-colors hover:border-brandRed hover:text-brandRed"
              aria-label="Back to spinner"
            >
              <Icon name="arrow-left" className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wide text-duoGraySub sm:text-xs">
                  Practice Assignment
                </span>
                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black sm:text-xs ${status.pill}`}>
                  {status.label}
                </span>
                {isAi && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-brandBlueGhost px-2.5 py-0.5 text-[10px] font-black text-brandBlueDark sm:text-xs">
                    <Icon name="wand-2" className="h-3 w-3" />
                    AI Brief
                  </span>
                )}
              </div>
              <h2 className="truncate text-xl font-black text-[#1E293B] sm:text-2xl">
                {role.role} Practice Brief
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onSpinAnother}
              className="btn-3d btn-3d-white flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-duoBorder bg-white px-3 py-2.5 text-xs font-extrabold text-[#1E293B] hover:bg-duoSurface sm:flex-none sm:px-4 sm:text-sm"
            >
              <Icon name="refresh-cw" className="h-4 w-4 text-brandRed" />
              Spin Another
            </button>
            <button
              type="button"
              onClick={onStatusChange}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-black sm:flex-none sm:px-5 sm:text-sm ${status.button}`}
            >
              <Icon name="check-circle" className="h-4 w-4" />
              {status.buttonLabel}
            </button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl border-2 border-brandBlue/30 bg-gradient-to-r from-brandBlueGhost via-white to-brandRedGhost p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brandBlue text-white shadow-rwb-blue">
                <Icon name={aiLoading ? 'loader' : 'wand-2'} className={`h-5 w-5 ${aiLoading ? 'animate-spin' : ''}`} />
              </span>
              <div>
                <h3 className="flex flex-wrap items-center gap-2 text-base font-black text-[#1E293B]">
                  AI Live Brief
                  <span className="rounded-full border border-blue-200 bg-white px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-brandBlueDark">
                    OpenRouter
                  </span>
                  {hasApiKey && autoRefresh && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Auto {refreshWindow}h
                    </span>
                  )}
                </h3>
                <p className="mt-0.5 text-xs font-bold leading-relaxed text-duoGraySub sm:text-sm">
                  {hasApiKey
                    ? autoRefresh
                      ? `Fresh briefs are pulled automatically every ${refreshWindow} hours${
                          webSearch ? ' with live web search' : ''
                        }. You can also refresh right now.`
                      : `Pull a fresh, current project brief tailored to this role using your OpenRouter key.${
                          webSearch ? ' Live web search is enabled.' : ''
                        }`
                    : 'Connect your OpenRouter API key to generate up-to-date project briefs and learning material.'}
                </p>
                {isAi && role.aiMeta && (
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-bold text-duoGraySub">
                    <Icon name="clock" className="h-3 w-3" />
                    {formatGeneratedAt(role.aiMeta.generatedAt)}
                    <span className="h-1 w-1 rounded-full bg-duoBorderDark" />
                    {shortModel(role.aiMeta.model)}
                    {role.aiMeta.webSearch && (
                      <>
                        <span className="h-1 w-1 rounded-full bg-duoBorderDark" />
                        <span className="inline-flex items-center gap-1 text-brandBlueDark">
                          <Icon name="trending-up" className="h-3 w-3" />
                          Web search
                        </span>
                      </>
                    )}
                    {isStale && (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-amber-700">
                        Update available
                      </span>
                    )}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={hasApiKey ? onGenerateAI : onOpenSettings}
              disabled={aiLoading}
              className={`btn-3d flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-black sm:text-sm ${
                hasApiKey
                  ? 'btn-3d-blue bg-brandBlue text-white shadow-rwb-blue hover:bg-brandBlueDark'
                  : 'btn-3d-red bg-brandRed text-white shadow-rwb-red hover:bg-brandRedDark'
              }`}
            >
              <Icon
                name={aiLoading ? 'loader' : hasApiKey ? 'sparkles' : 'key'}
                className={`h-4 w-4 ${aiLoading ? 'animate-spin' : ''}`}
              />
              {aiLoading
                ? 'Generating…'
                : hasApiKey
                  ? isAi
                    ? 'Refresh AI Brief'
                    : 'Generate AI Brief'
                  : 'Add API Key'}
            </button>
          </div>

          {aiError && (
            <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-brandRedDark">
              <div className="flex items-start gap-2">
                <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p>{aiError}</p>
                  <p className="mt-1 text-[11px] font-bold leading-relaxed text-red-700/80">
                    Free routers can switch models between requests, and some free models ignore
                    JSON instructions or run out of tokens. Retrying usually works, or pick a more
                    reliable free model in Settings.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenSettings}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-black text-brandRedDark ring-1 ring-red-200 hover:bg-red-100"
                  >
                    <Icon name="settings" className="h-3 w-3" />
                    Open Settings
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="duo-card animate-reveal space-y-3 bg-white p-5" style={{ animationDelay: '0.05s' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm"
                  style={{ backgroundColor: role.color }}
                >
                  <RoleIcon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-duoGraySub">
                  1. Role
                </span>
              </div>
              <span className="rounded-md border border-blue-100 bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-brandBlue">
                ROLE #{String(role.id).padStart(2, '0')}
              </span>
            </div>
            <h3 className="text-xl font-black text-[#1E293B]">{role.role}</h3>
            <p className="text-sm font-semibold text-duoGraySub">{role.description}</p>
          </div>

          <div className="duo-card animate-reveal space-y-3 bg-white p-5" style={{ animationDelay: '0.12s' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-300 bg-brandBlue text-white shadow-sm">
                  <Icon name="lightbulb" className="h-5 w-5" />
                </span>
                <span className="text-xs font-black uppercase tracking-wider text-duoGraySub">
                  2. Project
                </span>
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-black sm:text-xs ${difficulty}`}>
                {brief.difficulty.toUpperCase()} DIFFICULTY
              </span>
            </div>
            <h3 className="text-lg font-black leading-snug text-[#1E293B] sm:text-xl">
              {brief.title}
            </h3>
            <p className="text-sm font-semibold text-duoGraySub">
              Estimated effort: ~3 to 5 hours of focused coding practice.
            </p>
          </div>

          <div className="duo-card animate-reveal space-y-3 bg-white p-5" style={{ animationDelay: '0.18s' }}>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brandBlueDark text-white shadow-sm">
                <Icon name="briefcase" className="h-5 w-5" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-duoGraySub">
                3. Real-World Case
              </span>
            </div>
            <p className="text-sm font-bold leading-relaxed text-[#1E293B]">{brief.case}</p>
          </div>

          <div className="duo-card animate-reveal space-y-3 bg-white p-5" style={{ animationDelay: '0.25s' }}>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brandRed text-white shadow-sm">
                <Icon name="graduation-cap" className="h-5 w-5" />
              </span>
              <span className="text-xs font-black uppercase tracking-wider text-duoGraySub">
                4. New Material To Learn
              </span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {brief.newMaterial.map((material) => (
                <span
                  key={material}
                  className="flex items-center gap-1.5 rounded-xl border border-duoBorder bg-duoSurface px-3 py-1.5 text-xs font-black text-[#1E293B]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-brandRed" />
                  {material}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
          <div className="space-y-4 rounded-3xl border-2 border-duoBorder bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between border-b border-duoBorder pb-3">
              <div className="flex items-center gap-2">
                <Icon name="layers" className="h-5 w-5 text-brandBlue" />
                <h3 className="text-lg font-black text-[#1E293B]">Requirements</h3>
              </div>
              <span className="text-xs font-extrabold text-duoGraySub">Core specs</span>
            </div>
            <ul className="space-y-2.5 text-sm font-bold text-[#1E293B]">
              {brief.requirements.map((requirement, index) => (
                <li
                  key={`${requirement}-${index}`}
                  className="flex items-start gap-2.5 rounded-xl p-2 transition-colors hover:bg-duoSurface"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-black text-brandBlue">
                    {index + 1}
                  </span>
                  <span className="text-sm font-bold leading-snug text-[#1E293B]">
                    {requirement}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4 rounded-3xl border-2 border-duoBorder bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between border-b border-duoBorder pb-3">
              <div className="flex items-center gap-2">
                <Icon name="check-square" className="h-5 w-5 text-brandRed" />
                <h3 className="text-lg font-black text-[#1E293B]">Acceptance Checklist</h3>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-black ${
                  completedCriteria === brief.acceptanceCriteria.length
                    ? 'bg-brandRed text-white'
                    : 'border border-red-200 bg-brandRedLight text-brandRedDark'
                }`}
              >
                {completedCriteria}/{brief.acceptanceCriteria.length} Done
              </span>
            </div>
            <div className="space-y-3">
              {brief.acceptanceCriteria.map((criterion, index) => {
                const checked = criteriaDone[index]
                return (
                  <label
                    key={`${criterion}-${index}`}
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3 transition-all ${
                      checked
                        ? 'border-brandRed bg-red-50/50'
                        : 'border-duoBorder bg-white hover:border-gray-300'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => onToggleCriteria(index, event.target.checked)}
                      className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-lg border-2 border-duoBorder accent-brandRed focus:ring-brandRed"
                    />
                    <span
                      className={`text-sm font-bold leading-snug ${
                        checked ? 'text-duoGraySub line-through' : 'text-[#1E293B]'
                      }`}
                    >
                      {criterion}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        </div>

        <div className="space-y-3 rounded-3xl border-2 border-duoBorder bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Icon name="message-square" className="h-5 w-5 text-brandBlue" />
              <h3 className="text-lg font-black text-[#1E293B]">
                Developer Reflection &amp; Takeaways
              </h3>
            </div>
            <span className="text-xs font-bold text-duoGraySub">Auto-saved to localStorage</span>
          </div>
          <textarea
            value={role.reflection || ''}
            onChange={(event) => onReflectionChange(event.target.value)}
            rows={3}
            placeholder="What was the trickiest part? What concepts clicked for you in this role challenge?"
            className="focus-ring w-full rounded-2xl border-2 border-duoBorder bg-duoSurface p-4 text-sm font-bold text-[#1E293B] outline-none transition-all placeholder:text-gray-400 focus:border-brandBlue focus:bg-white"
          />
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="flex items-center gap-1 text-xs font-bold text-brandBlue">
              <Icon name="check" className="h-3.5 w-3.5" /> Progress saved locally
            </span>
            <button
              type="button"
              onClick={onSaveReflection}
              className="btn-3d btn-3d-blue flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2.5 text-xs font-black text-white shadow-rwb-blue hover:bg-brandBlueDark"
            >
              <Icon name="save" className="h-3.5 w-3.5" /> Save Reflection (+15 XP)
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
