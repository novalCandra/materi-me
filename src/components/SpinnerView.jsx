import { useCallback, useEffect, useRef, useState } from 'react'
import { getIcon } from '../lib/icons.js'
import { playTick } from '../lib/audio.js'

const STAGE_W = 560
const STAGE_H = 520
const ARC_RADIUS = 340
const ARC_CENTER_X = 140
const ARC_CENTER_Y = 260
const ANGLE_SPACING = (24 * Math.PI) / 180

const DIFFICULTY_STYLES = {
  easy: 'bg-blue-50 text-brandBlue border-blue-200',
  medium: 'bg-blue-100 text-brandBlueDark border-blue-300',
  hard: 'bg-red-50 text-brandRed border-red-200',
}

function SpinnerWheel({
  roles,
  selectedIndex,
  spinMode,
  spinToken,
  audioEnabled,
  keyboardEnabled,
  onSelect,
  onSpinEnd,
  onBusyChange,
}) {
  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const offsetRef = useRef(selectedIndex)
  const [offset, setOffset] = useState(selectedIndex)
  const [isSpinning, setIsSpinning] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [stageWidth, setStageWidth] = useState(STAGE_W)

  const animRef = useRef(null)
  const spinningRef = useRef(false)
  const draggingRef = useRef(false)
  const lastTickRef = useRef(Math.round(selectedIndex))
  const startYRef = useRef(0)
  const startOffsetRef = useRef(0)
  const movedRef = useRef(false)
  const firstTokenRef = useRef(spinToken)

  const rolesRef = useRef(roles)
  const modeRef = useRef(spinMode)
  const audioRef = useRef(audioEnabled)
  const onSelectRef = useRef(onSelect)
  const onSpinEndRef = useRef(onSpinEnd)
  const onBusyRef = useRef(onBusyChange)
  const scaleRef = useRef(1)

  rolesRef.current = roles
  modeRef.current = spinMode
  audioRef.current = audioEnabled
  onSelectRef.current = onSelect
  onSpinEndRef.current = onSpinEnd
  onBusyRef.current = onBusyChange

  const scale = Math.max(0.46, Math.min(1, stageWidth / STAGE_W))
  scaleRef.current = scale

  const updateOffset = useCallback((value) => {
    offsetRef.current = value
    setOffset(value)
  }, [])

  const cancelAnimation = useCallback(() => {
    if (animRef.current) {
      cancelAnimationFrame(animRef.current)
      animRef.current = null
    }
  }, [])

  const playTickIfNeeded = useCallback((value) => {
    const nearest = Math.round(value)
    if (nearest !== lastTickRef.current) {
      lastTickRef.current = nearest
      playTick(audioRef.current)
    }
  }, [])

  const animateTo = useCallback(
    (target, duration, onDone) => {
      cancelAnimation()
      const start = offsetRef.current
      const startTime = performance.now()

      const frame = (now) => {
        const progress = Math.min(1, (now - startTime) / duration)
        const eased = 1 - Math.pow(1 - progress, 3.4)
        const value = start + (target - start) * eased
        updateOffset(value)
        playTickIfNeeded(value)
        if (progress < 1) {
          animRef.current = requestAnimationFrame(frame)
        } else {
          animRef.current = null
          updateOffset(target)
          onDone?.()
        }
      }

      animRef.current = requestAnimationFrame(frame)
    },
    [cancelAnimation, playTickIfNeeded, updateOffset],
  )

  const commit = useCallback((value) => {
    const total = rolesRef.current.length
    if (!total) return
    const index = ((Math.round(value) % total) + total) % total
    onSelectRef.current?.(index)
  }, [])

  const step = useCallback(
    (direction) => {
      if (spinningRef.current || draggingRef.current) return
      const target = Math.round(offsetRef.current) + direction
      animateTo(target, 260, () => commit(target))
    },
    [animateTo, commit],
  )

  const spin = useCallback(() => {
    if (spinningRef.current || draggingRef.current) return
    const list = rolesRef.current
    const total = list.length
    if (!total) return

    spinningRef.current = true
    setIsSpinning(true)
    onBusyRef.current?.(true)
    cancelAnimation()

    const currentMod = ((Math.round(offsetRef.current) % total) + total) % total

    let targetIndex
    if (modeRef.current === 'guided') {
      const incomplete = list.filter((role) => role.status !== 'done')
      const pool = incomplete.length ? incomplete : list
      targetIndex = list.findIndex(
        (role) => role.id === pool[Math.floor(Math.random() * pool.length)].id,
      )
    } else {
      let next
      do {
        next = Math.floor(Math.random() * total)
      } while (next === currentMod && total > 1)
      targetIndex = next
    }

    let forwardSteps = (targetIndex - currentMod + total) % total
    if (forwardSteps < 4) forwardSteps += total
    const end = Math.round(offsetRef.current) + 20 + forwardSteps

    animateTo(end, 2800, () => {
      spinningRef.current = false
      setIsSpinning(false)
      onBusyRef.current?.(false)
      updateOffset(end)
      onSpinEndRef.current?.(targetIndex)
    })
  }, [animateTo, cancelAnimation, updateOffset])

  useEffect(() => {
    const element = wrapRef.current
    if (!element) return undefined
    const measure = () => setStageWidth(element.getBoundingClientRect().width || STAGE_W)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (spinningRef.current || draggingRef.current) return
    const total = roles.length
    if (!total) return
    const current = Math.round(offsetRef.current)
    const currentMod = ((current % total) + total) % total
    if (currentMod === selectedIndex) return
    let delta = (selectedIndex - currentMod + total) % total
    if (delta > total / 2) delta -= total
    animateTo(current + delta, 300)
  }, [selectedIndex, roles.length, animateTo])

  useEffect(() => {
    if (spinToken === firstTokenRef.current) return
    firstTokenRef.current = spinToken
    spin()
  }, [spinToken, spin])

  useEffect(() => {
    if (!isDragging) return undefined

    const handleMove = (event) => {
      const delta = event.clientY - startYRef.current
      if (Math.abs(delta) > 6) movedRef.current = true
      const next = startOffsetRef.current - delta / (70 * scaleRef.current)
      updateOffset(next)
      playTickIfNeeded(next)
    }

    const handleUp = () => {
      draggingRef.current = false
      setIsDragging(false)
      const target = Math.round(offsetRef.current)
      animateTo(target, 240, () => commit(target))
    }

    window.addEventListener('pointermove', handleMove)
    window.addEventListener('pointerup', handleUp)
    window.addEventListener('pointercancel', handleUp)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('pointercancel', handleUp)
    }
  }, [animateTo, commit, isDragging, playTickIfNeeded, updateOffset])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return undefined
    const handleWheel = (event) => {
      if (spinningRef.current) return
      event.preventDefault()
      const direction = event.deltaY > 0 ? 1 : -1
      const target = Math.round(offsetRef.current) + direction
      animateTo(target, 280, () => commit(target))
    }
    stage.addEventListener('wheel', handleWheel, { passive: false })
    return () => stage.removeEventListener('wheel', handleWheel)
  }, [animateTo, commit])

  useEffect(() => {
    if (!keyboardEnabled) return undefined
    const handleKey = (event) => {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || event.target?.isContentEditable)
        return
      if (event.code === 'Space') {
        event.preventDefault()
        spin()
      } else if (event.code === 'ArrowDown') {
        event.preventDefault()
        step(1)
      } else if (event.code === 'ArrowUp') {
        event.preventDefault()
        step(-1)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [keyboardEnabled, spin, step])

  useEffect(() => () => cancelAnimation(), [cancelAnimation])

  const handlePointerDown = (event) => {
    if (spinningRef.current) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    cancelAnimation()
    draggingRef.current = true
    setIsDragging(true)
    movedRef.current = false
    startYRef.current = event.clientY
    startOffsetRef.current = offsetRef.current
    lastTickRef.current = Math.round(offsetRef.current)
  }

  const handleItemClick = (absoluteIndex, isSelected) => {
    if (isSelected || spinningRef.current || movedRef.current) return
    animateTo(absoluteIndex, 300, () => commit(absoluteIndex))
  }

  const total = roles.length
  const centerIndex = Math.round(offset)
  const items = []
  for (let i = centerIndex - 4; i <= centerIndex + 4; i += 1) {
    const roleIndex = ((i % total) + total) % total
    const role = roles[roleIndex]
    if (!role) continue
    const distance = i - offset
    const angle = distance * ANGLE_SPACING
    const x = ARC_CENTER_X + Math.cos(angle) * ARC_RADIUS
    const y = ARC_CENTER_Y + Math.sin(angle) * ARC_RADIUS
    const rotation = angle * (180 / Math.PI) * 0.75
    const absDistance = Math.abs(distance)
    const itemScale = Math.max(0.65, 1.15 - absDistance * 0.16)
    const opacity = Math.max(0.12, 1 - absDistance * 0.28)
    const isSelected = absDistance < 0.45
    items.push({
      role,
      roleIndex,
      absoluteIndex: i,
      x,
      y,
      rotation,
      itemScale,
      opacity,
      isSelected,
      distance,
    })
  }

  return (
    <div className="relative w-full max-w-[560px] rounded-3xl border-2 border-duoBorder bg-white p-3 shadow-sm sm:p-4">
      <div className="pointer-events-none absolute left-4 top-3 z-30 flex items-center gap-2 rounded-full border border-duoBorder bg-duoSurface px-3 py-1.5 text-[11px] font-extrabold text-duoGraySub sm:left-6 sm:top-4 sm:text-xs">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brandRedLight text-brandRed">
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M4 4l16 6.5-6.1 1.6-1.6 6.1z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span>Drag vertically or scroll</span>
      </div>

      <div
        ref={wrapRef}
        className="relative w-full overflow-hidden"
        style={{ height: `${Math.round(STAGE_H * scale)}px` }}
      >
        <div
          className="absolute left-0 top-0 origin-top-left select-none"
          style={{ width: STAGE_W, height: STAGE_H, transform: `scale(${scale})` }}
        >
          <svg
            className="pointer-events-none absolute inset-0 z-0 h-full w-full"
            viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
            aria-hidden="true"
          >
            <path
              d="M 400 20 Q 520 260 400 500"
              fill="none"
              stroke="#CBD5E1"
              strokeDasharray="6 6"
              strokeWidth="3"
            />
            <circle cx="280" cy="260" r="280" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          </svg>

          <div className="pointer-events-none absolute left-0 right-0 top-1/2 z-0 h-[88px] -translate-y-1/2 rounded-2xl border-y-2 border-brandBlue/30 bg-gradient-to-r from-blue-50/20 via-blue-50/70 to-blue-100/50" />

          <div className="absolute right-4 top-1/2 z-20 flex -translate-y-1/2 items-center">
            <div className="flex h-16 w-4 flex-col items-center justify-center gap-1 rounded-full border-2 border-white bg-[#1E3A8A] shadow-md">
              <span className="h-1.5 w-1.5 rounded-full bg-brandRed" />
              <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
              <span className="h-1.5 w-1.5 rounded-full bg-brandBlueLight" />
            </div>
          </div>

          <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 h-20 bg-gradient-to-b from-white via-white/80 to-transparent" />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-20 bg-gradient-to-t from-white via-white/80 to-transparent" />

          <div
            ref={stageRef}
            className={`absolute inset-0 z-10 h-full w-full ${
              isSpinning ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            style={{ touchAction: 'pan-x' }}
            onPointerDown={handlePointerDown}
          >
            {items.map((item) => {
              const Icon = getIcon(item.role.icon)
              return (
                <button
                  type="button"
                  key={`${item.roleIndex}-${item.distance > 0 ? 'd' : 'u'}`}
                  onClick={() => handleItemClick(item.absoluteIndex, item.isSelected)}
                  className="absolute flex items-center gap-3 text-left transition-opacity duration-75 focus:outline-none"
                  style={{
                    transform: `translate(${item.x}px, ${item.y}px) translate(-100%, -50%) scale(${item.itemScale})`,
                    opacity: item.opacity,
                    zIndex: item.isSelected ? 30 : Math.round(20 - Math.abs(item.distance)),
                  }}
                  aria-label={`Select ${item.role.role}`}
                  tabIndex={item.isSelected ? 0 : -1}
                >
                  {item.isSelected ? (
                    <>
                      <span
                        className="flex items-center gap-2 rounded-2xl border-2 border-brandRed bg-white px-4 py-2 shadow-md"
                        style={{ transform: `rotate(${item.rotation}deg)` }}
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-brandRed" />
                        <span className="whitespace-nowrap text-sm font-black tracking-tight text-[#1E293B]">
                          {item.role.role}
                        </span>
                      </span>
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-brandRed bg-brandRedLight text-brandRed shadow-md transition-transform hover:scale-105">
                        <Icon className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
                      </span>
                    </>
                  ) : (
                    <>
                      <span
                        className="whitespace-nowrap text-xs font-black text-duoGraySub"
                        style={{ transform: `rotate(${item.rotation}deg)` }}
                      >
                        {item.role.role}
                      </span>
                      <span
                        className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-duoBorder bg-white shadow-sm transition-transform hover:border-blue-300"
                        style={{ color: item.role.color }}
                      >
                        <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                    </>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3 text-[11px] font-bold text-duoGraySub sm:gap-6 sm:text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-red-300 bg-brandRed" /> Selected Role
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border border-duoBorder bg-duoSurface" /> Squircle Items
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            className="focus-ring rounded-lg border border-duoBorder p-1.5 font-black transition-colors hover:bg-white"
            aria-label="Previous role"
          >
            ▲ Prev
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            className="focus-ring rounded-lg border border-duoBorder p-1.5 font-black transition-colors hover:bg-white"
            aria-label="Next role"
          >
            ▼ Next
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SpinnerView({
  roles,
  selectedIndex,
  spinMode,
  onModeChange,
  onSelect,
  onSpinEnd,
  onViewBrief,
  audioEnabled,
  keyboardEnabled,
  hasApiKey,
  onOpenSettings,
}) {
  const [spinToken, setSpinToken] = useState(0)
  const [isSpinning, setIsSpinning] = useState(false)
  const selectedRole = roles[selectedIndex]
  const SelectedIcon = getIcon(selectedRole?.icon)
  const difficulty = selectedRole?.difficulty || 'medium'

  return (
    <section className="w-full flex-1">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-center space-y-6 lg:col-span-5">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-brandRedLight px-3 py-1 text-xs font-black uppercase tracking-wider text-brandRedDark">
              <span className="h-2 w-2 animate-ping rounded-full bg-brandRed" />
              Practice Machine • 10 Tech Roles
            </div>
            <h1 className="text-4xl font-black leading-tight tracking-tight text-[#1E293B] sm:text-5xl">
              Spin to craft your next <span className="text-brandRed">masterpiece.</span>
            </h1>
            <p className="text-base font-bold leading-relaxed text-duoGraySub">
              Drag the wheel arc or hit <span className="font-black text-brandRed">SPIN</span>. Lock
              in a role to unlock a realistic project brief, acceptance criteria checklist, and XP
              rewards — now refreshable with live AI briefs.
            </p>
          </div>

          <div className="flex max-w-md items-center gap-2 rounded-2xl border-2 border-duoBorder bg-white p-2 shadow-sm">
            <button
              type="button"
              onClick={() => onModeChange('random')}
              className={`focus-ring flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                spinMode === 'random'
                  ? 'bg-brandBlue text-white shadow-rwb-blue'
                  : 'text-duoGraySub hover:bg-duoSurface'
              }`}
            >
              <Icon name="shuffle" className="h-4 w-4" />
              Random Mode
            </button>
            <button
              type="button"
              onClick={() => onModeChange('guided')}
              className={`focus-ring flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2.5 text-xs font-extrabold transition-all sm:gap-2 sm:px-4 sm:text-sm ${
                spinMode === 'guided'
                  ? 'bg-brandBlue text-white shadow-rwb-blue'
                  : 'text-duoGraySub hover:bg-duoSurface'
              }`}
            >
              <Icon name="list-ordered" className="h-4 w-4" />
              Incomplete Only
            </button>
          </div>

          <div className="flex flex-col items-stretch gap-3 pt-1 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => setSpinToken((token) => token + 1)}
              disabled={isSpinning}
              className="btn-3d btn-3d-red flex items-center justify-center gap-3 rounded-2xl bg-brandRed px-8 py-4 text-lg font-black text-white transition-all hover:bg-[#E03838] active:translate-y-1 sm:px-10 sm:text-xl"
            >
              <Icon name="sparkles" className="h-6 w-6 animate-spin" />
              {isSpinning ? 'SPINNING…' : 'SPIN THE WHEEL!'}
            </button>
            <button
              type="button"
              onClick={onViewBrief}
              className="btn-3d btn-3d-white flex items-center justify-center gap-2 rounded-2xl border-2 border-duoBorder bg-white px-6 py-4 text-base font-extrabold text-[#1E293B] hover:bg-duoSurface"
            >
              <Icon name="eye" className="h-5 w-5 text-brandBlue" />
              View Brief
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-duoGraySub">
            <kbd className="rounded-lg border border-duoBorder bg-white px-2 py-1 font-black text-[#1E293B] shadow-sm">
              SPACE
            </kbd>
            <span>or Drag the wheel to spin anytime</span>
            <span className="hidden h-1 w-1 rounded-full bg-duoBorderDark sm:inline" />
            <button
              type="button"
              onClick={hasApiKey ? onViewBrief : onOpenSettings}
              className="inline-flex items-center gap-1.5 font-black text-brandBlue hover:underline"
            >
              <Icon name={hasApiKey ? 'wand-2' : 'key'} className="h-3.5 w-3.5" />
              {hasApiKey ? 'AI briefs ready' : 'Connect OpenRouter'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border-2 border-duoBorder bg-white p-4 shadow-sm">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/40 text-white shadow-sm"
                style={{ backgroundColor: selectedRole?.color || '#EF4444' }}
              >
                <SelectedIcon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-duoGraySub">
                  Active Target
                </span>
                <h4 className="truncate text-base font-black text-[#1E293B] sm:text-lg">
                  {selectedRole?.role}
                </h4>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-black sm:px-3 sm:text-xs ${DIFFICULTY_STYLES[difficulty]}`}
            >
              {difficulty.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center lg:col-span-7">
          <SpinnerWheel
            roles={roles}
            selectedIndex={selectedIndex}
            spinMode={spinMode}
            spinToken={spinToken}
            audioEnabled={audioEnabled}
            keyboardEnabled={keyboardEnabled}
            onSelect={onSelect}
            onSpinEnd={onSpinEnd}
            onBusyChange={setIsSpinning}
          />
        </div>
      </div>
    </section>
  )
}

function Icon({ name, className, strokeWidth }) {
  const Component = getIcon(name)
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden="true" />
}
