import { getIcon } from '../lib/icons.js'

function Icon({ name, className, strokeWidth }) {
  const Component = getIcon(name)
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}

function statusBadge(role) {
  if (role.status === 'done') {
    return (
      <span className="flex items-center gap-1 rounded-full border border-red-200 bg-red-100 px-2.5 py-1 text-[10px] font-black text-brandRedDark sm:text-xs">
        ✓ Done (+50 XP)
      </span>
    )
  }
  if (role.status === 'in-progress') {
    return (
      <span className="flex items-center gap-1 rounded-full border border-blue-200 bg-blue-100 px-2.5 py-1 text-[10px] font-black text-brandBlueDark sm:text-xs">
        ⚡ In Progress
      </span>
    )
  }
  return (
    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[10px] font-black text-duoGraySub sm:text-xs">
      Todo
    </span>
  )
}

export default function ProgressView({ roles, xp, streak, onOpenBrief, onReset }) {
  const completedCount = roles.filter((role) => role.status === 'done').length
  const percent = Math.round((completedCount / roles.length) * 100)

  return (
    <section className="w-full flex-1">
      <div className="mx-auto max-w-5xl space-y-5 sm:space-y-6">
        <div className="rounded-3xl border-2 border-duoBorder bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl border-2 border-brandRed bg-brandRedLight text-3xl shadow-sm">
                🦅
              </div>
              <div>
                <h2 className="text-xl font-black text-[#1E293B] sm:text-2xl">
                  Software Polymath Journey
                </h2>
                <p className="text-sm font-bold text-duoGraySub">
                  Mastering all 10 essential software roles step by step.
                </p>
              </div>
            </div>

            <div className="grid w-full grid-cols-3 gap-2 md:w-auto md:gap-3">
              <div className="rounded-2xl border border-duoBorder bg-duoSurface px-3 py-2 text-center">
                <span className="block text-xl font-black text-brandRed sm:text-2xl">
                  {streak} 🔥
                </span>
                <span className="text-[10px] font-extrabold text-duoGraySub sm:text-xs">
                  Day Streak
                </span>
              </div>
              <div className="rounded-2xl border border-duoBorder bg-duoSurface px-3 py-2 text-center">
                <span className="block text-xl font-black text-brandBlue sm:text-2xl">
                  {xp} 💎
                </span>
                <span className="text-[10px] font-extrabold text-duoGraySub sm:text-xs">
                  Total XP
                </span>
              </div>
              <div className="rounded-2xl border border-duoBorder bg-duoSurface px-3 py-2 text-center">
                <span className="block text-xl font-black text-brandBlueDark sm:text-2xl">
                  {percent}%
                </span>
                <span className="text-[10px] font-extrabold text-duoGraySub sm:text-xs">
                  10 Roles Done
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2 border-t border-duoBorder pt-5">
            <div className="flex justify-between text-xs font-black">
              <span className="text-[#1E293B]">Overall Role Mastery</span>
              <span className="text-brandRed">
                {completedCount} of {roles.length} Roles Completed
              </span>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full border-2 border-duoBorder bg-duoSurface p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-brandRed via-brandBlue to-brandBlueDark transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-black text-[#1E293B]">All 10 Tech Roles Breakdown</h3>
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-bold text-brandRed hover:underline"
            >
              Reset Demo Progress
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roles.map((role, index) => {
              const RoleIcon = getIcon(role.icon)
              const criteriaTotal = role.aiBrief
                ? role.aiBrief.acceptanceCriteria.length
                : role.acceptanceCriteria.length
              const criteriaChecked = role.criteriaDone
                ? role.criteriaDone.filter(Boolean).length
                : role.status === 'done'
                  ? criteriaTotal
                  : 0
              const criteriaPercent = criteriaTotal
                ? Math.round((criteriaChecked / criteriaTotal) * 100)
                : 0

              return (
                <div
                  key={role.id}
                  className="duo-card flex flex-col justify-between space-y-4 bg-white p-4 shadow-sm sm:p-5"
                >
                  <div>
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 text-white shadow-sm"
                          style={{ backgroundColor: role.color }}
                        >
                          <RoleIcon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <h4 className="truncate text-base font-black text-[#1E293B]">
                            {role.role}
                          </h4>
                          <p className="truncate text-xs font-bold text-duoGraySub">
                            {role.aiBrief?.title || role.title}
                          </p>
                        </div>
                      </div>
                      {statusBadge(role)}
                    </div>

                    <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-duoBorder bg-duoSurface">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${criteriaPercent}%`, backgroundColor: role.color }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[11px] font-bold text-duoGraySub">
                      <span>
                        Criteria: {criteriaChecked}/{criteriaTotal} completed
                      </span>
                      <span className="capitalize">
                        {role.aiBrief?.difficulty || role.difficulty} tier
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-duoBorder pt-2">
                    <span className="flex min-w-0 items-center gap-1 text-xs font-bold text-duoGraySub">
                      {role.aiBrief && (
                        <span className="rounded-full border border-blue-200 bg-brandBlueGhost px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wide text-brandBlueDark">
                          AI
                        </span>
                      )}
                      <span className="truncate">
                        {role.reflection ? '📝 Reflection written' : 'No notes yet'}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenBrief(index)}
                      className="btn-3d btn-3d-white flex shrink-0 items-center gap-1 rounded-xl border border-duoBorder bg-white px-3 py-1.5 text-xs font-black text-brandBlue hover:bg-duoSurface"
                    >
                      Open Brief
                      <Icon name="chevron-right" className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
