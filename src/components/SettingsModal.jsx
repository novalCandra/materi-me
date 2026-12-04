import { useEffect, useState } from 'react'
import { DEFAULT_MODEL } from '../lib/storage.js'
import { getIcon } from '../lib/icons.js'

const MODEL_SUGGESTIONS = [
  'openrouter/free',
  'openrouter/auto',
  'deepseek/deepseek-chat-v3-0324:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-4-31b-it:free',
]

function Icon({ name, className }) {
  const Component = getIcon(name)
  return <Component className={className} aria-hidden="true" />
}

export default function SettingsModal({ open, settings, onSave, onClose }) {
  const [apiKey, setApiKey] = useState(settings.apiKey || '')
  const [model, setModel] = useState(settings.model || DEFAULT_MODEL)
  const [autoRefresh, setAutoRefresh] = useState(settings.autoRefresh !== false)
  const [refreshHours, setRefreshHours] = useState(settings.refreshHours || 24)
  const [webSearch, setWebSearch] = useState(settings.webSearch === true)
  const [showKey, setShowKey] = useState(false)

  useEffect(() => {
    if (!open) return
    setApiKey(settings.apiKey || '')
    setModel(settings.model || DEFAULT_MODEL)
    setAutoRefresh(settings.autoRefresh !== false)
    setRefreshHours(settings.refreshHours || 24)
    setWebSearch(settings.webSearch === true)
    setShowKey(false)
  }, [open, settings.apiKey, settings.model, settings.autoRefresh, settings.refreshHours, settings.webSearch])

  useEffect(() => {
    if (!open) return undefined
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  if (!open) return null

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave({
      apiKey: apiKey.trim(),
      model: model.trim() || DEFAULT_MODEL,
      autoRefresh,
      refreshHours: Number(refreshHours) || 24,
      webSearch,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="animate-float-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-2 border-duoBorder bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brandBlue text-white shadow-rwb-blue">
              <Icon name="settings" className="h-5 w-5" />
            </span>
            <div>
              <h2 id="settings-title" className="text-lg font-black text-[#1E293B]">
                OpenRouter Settings
              </h2>
              <p className="text-xs font-bold text-duoGraySub">
                Connect AI to pull fresh project briefs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-xl border-2 border-duoBorder bg-duoSurface text-duoGraySub hover:border-brandRed hover:text-brandRed"
            aria-label="Close settings"
          >
            <Icon name="x" className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="api-key" className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-duoGraySub">
                <Icon name="key" className="h-3.5 w-3.5" />
                OpenRouter API Key
              </label>
              <a
                href="https://openrouter.ai/keys"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-xs font-black text-brandBlue hover:underline"
              >
                Get a key
                <Icon name="external-link" className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <input
                id="api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                placeholder="sk-or-v1-..."
                autoComplete="off"
                spellCheck="false"
                className="focus-ring w-full rounded-2xl border-2 border-duoBorder bg-duoSurface px-4 py-3 pr-12 font-mono text-sm font-bold text-[#1E293B] outline-none transition-all placeholder:text-gray-400 focus:border-brandBlue focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowKey((value) => !value)}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-duoGraySub hover:bg-duoSurfaceAlt"
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
              >
                <Icon name={showKey ? 'eye-off' : 'eye'} className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="model" className="mb-1.5 flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-duoGraySub">
              <Icon name="bot" className="h-3.5 w-3.5" />
              Model
            </label>
            <input
              id="model"
              list="openrouter-models"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              placeholder={DEFAULT_MODEL}
              spellCheck="false"
              className="focus-ring w-full rounded-2xl border-2 border-duoBorder bg-duoSurface px-4 py-3 font-mono text-sm font-bold text-[#1E293B] outline-none transition-all placeholder:text-gray-400 focus:border-brandBlue focus:bg-white"
            />
            <datalist id="openrouter-models">
              {MODEL_SUGGESTIONS.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
            <p className="mt-1.5 text-[11px] font-bold text-duoGraySub">
              Leave as <span className="font-mono">openrouter/free</span> to route through free
              models. Free models can be rate-limited during peak hours.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border-2 border-duoBorder bg-duoSurface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-duoGraySub">
                  <Icon name="refresh-cw" className="h-3.5 w-3.5" />
                  Auto-refresh briefs
                </p>
                <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-duoGraySub">
                  Regenerate a role&apos;s brief automatically when it gets old, so content keeps
                  up with current tools and trends. Existing checklist progress is preserved by
                  position.
                </p>
              </div>
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(event) => setAutoRefresh(event.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-brandBlue"
                aria-label="Enable auto-refresh for AI briefs"
              />
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-duoBorder pt-3">
              <label htmlFor="refresh-hours" className="text-xs font-black text-duoGraySub">
                Refresh after
              </label>
              <select
                id="refresh-hours"
                value={refreshHours}
                onChange={(event) => setRefreshHours(Number(event.target.value))}
                disabled={!autoRefresh}
                className="focus-ring rounded-xl border-2 border-duoBorder bg-white px-3 py-2 text-xs font-black text-[#1E293B] disabled:opacity-50"
              >
                <option value={6}>6 hours</option>
                <option value={12}>12 hours</option>
                <option value={24}>24 hours</option>
                <option value={48}>48 hours</option>
                <option value={72}>3 days</option>
                <option value={168}>7 days</option>
              </select>
            </div>

            <div className="flex items-start justify-between gap-3 border-t border-duoBorder pt-3">
              <div>
                <p className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-duoGraySub">
                  <Icon name="trending-up" className="h-3.5 w-3.5" />
                  Live web search
                </p>
                <p className="mt-0.5 text-[11px] font-bold leading-relaxed text-duoGraySub">
                  Adds current web results through OpenRouter&apos;s web plugin. This can use
                  OpenRouter credits even with free models.
                </p>
              </div>
              <input
                type="checkbox"
                checked={webSearch}
                onChange={(event) => setWebSearch(event.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 cursor-pointer accent-brandBlue"
                aria-label="Enable live web search for AI briefs"
              />
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] font-bold leading-relaxed text-amber-800">
            <Icon name="shield-check" className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Your key is stored only in this browser&apos;s localStorage and sent directly to
              OpenRouter. For a public deployment, proxy requests through your own backend so the
              key is never exposed.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setApiKey('')}
              className="rounded-xl px-3 py-2 text-xs font-black text-duoGraySub hover:bg-duoSurface hover:text-brandRed"
            >
              Clear key
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-3d btn-3d-white rounded-xl border-2 border-duoBorder bg-white px-4 py-2.5 text-xs font-black text-[#1E293B] hover:bg-duoSurface"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-3d btn-3d-blue flex items-center gap-1.5 rounded-xl bg-brandBlue px-4 py-2.5 text-xs font-black text-white shadow-rwb-blue hover:bg-brandBlueDark"
              >
                <Icon name="check" className="h-4 w-4" />
                Save settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
