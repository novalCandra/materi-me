import { getIcon } from '../lib/icons.js'

const NAV_ITEMS = [
  { id: 'spinner', label: 'Role Spinner', icon: 'compass' },
  { id: 'brief', label: 'Project Brief', icon: 'file-code' },
  { id: 'progress', label: 'My Progress', icon: 'trophy' },
]

function StatPill({ icon, value, label, className = '' }) {
  const Icon = getIcon(icon)
  return (
    <div
      className={`flex items-center gap-1.5 rounded-2xl border-2 border-duoBorder bg-duoSurface px-2.5 py-1.5 ${className}`}
      title={label}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="text-sm font-black text-[#1E293B]">{value}</span>
    </div>
  )
}

export default function Header({
  activeTab,
  onTabChange,
  streak,
  xp,
  completed,
  total,
  audioEnabled,
  onToggleAudio,
  onOpenSettings,
  hasApiKey,
  showBriefDot,
}) {
  const SoundIcon = getIcon(audioEnabled ? 'volume-2' : 'volume-x')
  const SettingsIcon = getIcon('settings')

  return (
    <header className="sticky top-0 z-40 border-b-2 border-duoBorder bg-white px-4 py-3 shadow-sm sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onTabChange('spinner')}
          className="focus-ring flex items-center gap-3 rounded-2xl text-left"
          aria-label="Role Spinner home"
        >
          <span className="flex h-11 w-11 shrink-0 -rotate-3 transform items-center justify-center rounded-2xl bg-brandRed text-2xl font-black text-white shadow-rwb-red transition-transform hover:rotate-0">
            <span aria-hidden="true">⚡</span>
          </span>
          <span>
            <span className="flex items-center gap-1.5">
              <span className="text-xl font-black tracking-tight text-[#1E293B] sm:text-2xl">
                Role<span className="text-brandRed">Spinner</span>
              </span>
              <span className="hidden rounded-full border border-blue-200 bg-brandBlueGhost px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-brandBlueDark sm:inline">
                AI RWB
              </span>
            </span>
            <span className="hidden text-xs font-bold text-duoGraySub sm:block">
              Level up your tech career • AI briefs via OpenRouter
            </span>
          </span>
        </button>

        <nav
          className="hidden items-center gap-2 rounded-2xl border-2 border-duoBorder bg-duoSurface p-1.5 md:flex"
          aria-label="Main navigation"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = getIcon(item.icon)
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`focus-ring flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-extrabold transition-all lg:px-5 ${
                  isActive
                    ? 'border border-duoBorder bg-white text-brandRed shadow-sm'
                    : 'text-duoGraySub hover:text-[#1E293B]'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
                {item.id === 'brief' && showBriefDot && (
                  <span className="h-2 w-2 rounded-full bg-brandRed" aria-hidden="true" />
                )}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <StatPill
            icon="flame"
            value={streak}
            label="Day streak"
            className="hidden text-brandRed sm:flex"
          />
          <StatPill
            icon="gem"
            value={xp}
            label="Total XP"
            className="hidden text-brandBlue sm:flex"
          />
          <StatPill
            icon="star"
            value={`${completed}/${total}`}
            label="Completed roles"
            className="hidden text-brandBlueDark md:flex"
          />
          <button
            type="button"
            onClick={onToggleAudio}
            className="focus-ring flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-duoBorder bg-duoSurface text-duoGraySub transition-colors hover:border-brandRed hover:text-brandRed"
            title={audioEnabled ? 'Mute sound effects' : 'Enable sound effects'}
            aria-label={audioEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          >
            <SoundIcon className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="focus-ring relative flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-duoBorder bg-duoSurface text-duoGraySub transition-colors hover:border-brandBlue hover:text-brandBlue"
            title="OpenRouter settings"
            aria-label="Open OpenRouter settings"
          >
            <SettingsIcon className="h-5 w-5" aria-hidden="true" />
            <span
              className={`absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white ${
                hasApiKey ? 'bg-emerald-500' : 'bg-amber-400'
              }`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex justify-around border-t border-duoBorder pt-2.5 text-xs font-black md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = getIcon(item.icon)
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`focus-ring flex items-center gap-1 rounded-lg px-3 py-1 ${
                isActive
                  ? 'border-b-2 border-brandRed text-brandRed'
                  : 'text-duoGraySub'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {item.label.replace('Role ', '').replace('Project ', '').replace('My ', '')}
            </button>
          )
        })}
      </div>
    </header>
  )
}
