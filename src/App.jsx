import { useCallback, useEffect, useRef, useState } from 'react'
import confetti from 'canvas-confetti'
import Header from './components/Header.jsx'
import SpinnerView from './components/SpinnerView.jsx'
import BriefView from './components/BriefView.jsx'
import ProgressView from './components/ProgressView.jsx'
import Footer from './components/Footer.jsx'
import SettingsModal from './components/SettingsModal.jsx'
import Toast from './components/Toast.jsx'
import { createInitialRoles } from './data/roles.js'
import {
  loadAISettings,
  loadState,
  saveAISettings,
  saveState,
} from './lib/storage.js'
import { generateBrief } from './lib/openrouter.js'
import { playFanfare, playTick } from './lib/audio.js'

const STATUS_ORDER = ['todo', 'in-progress', 'done']

function criteriaFor(role) {
  return role.aiBrief ? role.aiBrief.acceptanceCriteria : role.acceptanceCriteria
}

export default function App() {
  const [initialState] = useState(() => loadState(createInitialRoles()))
  const [roles, setRoles] = useState(initialState.roles)
  const [selectedIndex, setSelectedIndex] = useState(initialState.selectedIndex)
  const [streak, setStreak] = useState(initialState.streak)
  const [xp, setXp] = useState(initialState.xp)
  const [spinMode, setSpinMode] = useState(initialState.spinMode)
  const [audioEnabled, setAudioEnabled] = useState(initialState.audioEnabled)

  const [activeTab, setActiveTab] = useState('spinner')
  const [briefDot, setBriefDot] = useState(true)
  const [aiSettings, setAiSettings] = useState(() => loadAISettings())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)
  const [toast, setToast] = useState(null)
  const aiAbortRef = useRef(null)
  const autoRefreshAttemptRef = useRef(null)
  const generateAIRef = useRef(null)

  const selectedRole = roles[selectedIndex] || roles[0]
  const hasApiKey = Boolean(aiSettings.apiKey && aiSettings.apiKey.trim())
  const completedCount = roles.filter((role) => role.status === 'done').length

  const showToast = useCallback((type, title, message) => {
    setToast({ type, title, message, id: Date.now() })
  }, [])

  const fireConfetti = useCallback((intensity = 0.5) => {
    try {
      confetti({
        particleCount: Math.max(24, Math.round(70 * intensity)),
        spread: 72,
        origin: { y: 0.62 },
        colors: ['#EF4444', '#2563EB', '#FFFFFF', '#DC2626', '#1E40AF', '#1D4ED8'],
      })
    } catch {
      /* confetti is decorative */
    }
  }, [])

  useEffect(() => {
    saveState({ roles, selectedIndex, streak, xp, spinMode, audioEnabled })
  }, [roles, selectedIndex, streak, xp, spinMode, audioEnabled])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 4600)
    return () => clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeTab])

  useEffect(() => {
    setAiError(null)
  }, [selectedIndex])

  useEffect(
    () => () => {
      aiAbortRef.current?.abort()
    },
    [],
  )

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    if (tab === 'brief') setBriefDot(false)
  }

  const handleSelect = (index) => setSelectedIndex(index)

  const handleSpinEnd = (index) => {
    setSelectedIndex(index)
    setBriefDot(true)
    playFanfare(audioEnabled)
    fireConfetti(0.55)
  }

  const handleToggleAudio = () => {
    const next = !audioEnabled
    setAudioEnabled(next)
    if (next) playTick(true)
  }

  const addXp = (amount) => setXp((value) => value + amount)

  const handleStatusChange = () => {
    if (!selectedRole) return
    const nextStatus =
      STATUS_ORDER[(STATUS_ORDER.indexOf(selectedRole.status) + 1) % STATUS_ORDER.length]
    const criteria = criteriaFor(selectedRole)
    const criteriaDone =
      nextStatus === 'done'
        ? criteria.map(() => true)
        : criteria.map((_, index) => Boolean(selectedRole.criteriaDone?.[index]))

    setRoles((prev) =>
      prev.map((role) =>
        role.id === selectedRole.id ? { ...role, status: nextStatus, criteriaDone } : role,
      ),
    )

    if (nextStatus === 'done' && selectedRole.status !== 'done') {
      addXp(50)
      playFanfare(audioEnabled)
      fireConfetti(0.8)
      showToast('success', 'Project completed!', '+50 XP added to your journey.')
    } else if (nextStatus === 'in-progress' && selectedRole.status === 'todo') {
      addXp(10)
      playTick(audioEnabled)
      showToast('info', 'Project started', '+10 XP for getting underway.')
    } else if (nextStatus === 'todo' && selectedRole.status === 'done') {
      showToast('info', 'Project reopened', 'You can work through the checklist again.')
    }
  }

  const handleToggleCriteria = (index, checked) => {
    if (!selectedRole) return
    const criteria = criteriaFor(selectedRole)
    const criteriaDone = criteria.map((_, itemIndex) =>
      itemIndex === index ? checked : Boolean(selectedRole.criteriaDone?.[itemIndex]),
    )
    const allDone = criteriaDone.every(Boolean)
    let nextStatus = selectedRole.status
    if (allDone && nextStatus !== 'done') nextStatus = 'done'
    if (!allDone && nextStatus === 'done') nextStatus = 'in-progress'

    setRoles((prev) =>
      prev.map((role) =>
        role.id === selectedRole.id ? { ...role, criteriaDone, status: nextStatus } : role,
      ),
    )

    if (allDone && selectedRole.status !== 'done') {
      addXp(50)
      playFanfare(audioEnabled)
      fireConfetti(0.8)
      showToast('success', 'All criteria met!', 'Project marked complete. +50 XP')
    } else {
      playTick(audioEnabled)
    }
  }

  const handleReflectionChange = (text) => {
    if (!selectedRole) return
    setRoles((prev) =>
      prev.map((role) => (role.id === selectedRole.id ? { ...role, reflection: text } : role)),
    )
  }

  const handleSaveReflection = () => {
    if (!selectedRole) return
    const text = (selectedRole.reflection || '').trim()
    if (!text) {
      showToast('info', 'Nothing to save yet', 'Write a short reflection before saving.')
      return
    }

    if (!selectedRole.reflectionRewarded) {
      setRoles((prev) =>
        prev.map((role) =>
          role.id === selectedRole.id ? { ...role, reflectionRewarded: true } : role,
        ),
      )
      addXp(15)
      fireConfetti(0.3)
      showToast('success', 'Reflection saved', '+15 XP for capturing your takeaways.')
    } else {
      showToast('success', 'Reflection saved', 'Your notes are stored locally in this browser.')
    }
  }

  const handleGenerateAI = async (options = {}) => {
    if (!selectedRole) return
    const isAuto = options?.auto === true
    if (!hasApiKey) {
      setSettingsOpen(true)
      showToast(
        'info',
        'Connect OpenRouter first',
        'Add your API key to generate current AI project briefs.',
      )
      return
    }

    aiAbortRef.current?.abort()
    const controller = new AbortController()
    aiAbortRef.current = controller
    setAiLoading(true)
    setAiError(null)

    try {
      const { brief, meta } = await generateBrief({
        role: selectedRole,
        apiKey: aiSettings.apiKey.trim(),
        model: aiSettings.model,
        webSearch: aiSettings.webSearch === true,
        signal: controller.signal,
      })

      setRoles((prev) =>
        prev.map((role) => {
          if (role.id !== selectedRole.id) return role

          if (isAuto) {
            const criteriaDone = brief.acceptanceCriteria.map((_, index) =>
              Boolean(role.criteriaDone?.[index]),
            )
            const allDone = criteriaDone.every(Boolean)
            return {
              ...role,
              aiBrief: brief,
              aiMeta: meta,
              criteriaDone,
              status: role.status === 'done' && !allDone ? 'in-progress' : role.status,
            }
          }

          return {
            ...role,
            aiBrief: brief,
            aiMeta: meta,
            criteriaDone: brief.acceptanceCriteria.map(() => false),
            status: 'todo',
          }
        }),
      )

      setBriefDot(false)
      if (!isAuto) {
        fireConfetti(0.45)
        showToast(
          'success',
          'Fresh AI brief ready',
          `Generated a new ${selectedRole.role} brief with ${meta.model}.`,
        )
      } else {
        showToast(
          'info',
          'AI brief auto-updated',
          `${selectedRole.role} now reflects the latest trends.`,
        )
      }
    } catch (error) {
      if (error?.name === 'AbortError') return
      const message = error?.message || 'Could not generate a brief right now.'
      setAiError(message)
      showToast(
        'error',
        isAuto ? 'Auto-refresh failed' : 'AI generation failed',
        message,
      )
      if (error?.status === 401) setSettingsOpen(true)
    } finally {
      if (aiAbortRef.current === controller) {
        aiAbortRef.current = null
        setAiLoading(false)
      }
    }
  }

  generateAIRef.current = handleGenerateAI

  useEffect(() => {
    if (activeTab !== 'brief' || !hasApiKey || !aiSettings.autoRefresh || aiLoading || aiError) {
      return
    }
    const role = roles[selectedIndex]
    if (!role) return

    const refreshHours = Number(aiSettings.refreshHours) || 24
    const generatedAt = role.aiMeta?.generatedAt
      ? new Date(role.aiMeta.generatedAt).getTime()
      : 0
    const isStale =
      !role.aiBrief || !generatedAt || Date.now() - generatedAt > refreshHours * 60 * 60 * 1000
    if (!isStale) return

    const attemptKey = `${role.id}:${role.aiMeta?.generatedAt || 'none'}`
    if (autoRefreshAttemptRef.current === attemptKey) return
    autoRefreshAttemptRef.current = attemptKey
    generateAIRef.current?.({ auto: true })
  }, [
    activeTab,
    selectedIndex,
    hasApiKey,
    aiSettings.autoRefresh,
    aiSettings.refreshHours,
    aiLoading,
    aiError,
    roles,
  ])

  const handleOpenBrief = (index) => {
    setSelectedIndex(index)
    setActiveTab('brief')
    setBriefDot(false)
  }

  const handleSaveSettings = (nextSettings) => {
    setAiSettings(nextSettings)
    saveAISettings(nextSettings)
    setSettingsOpen(false)
    setAiError(null)
    autoRefreshAttemptRef.current = null
    showToast(
      'success',
      nextSettings.apiKey ? 'OpenRouter connected' : 'Settings saved',
      nextSettings.apiKey
        ? `AI briefs will use ${nextSettings.model}.`
        : 'Add a key anytime to enable AI brief generation.',
    )
  }

  const handleResetProgress = () => {
    if (!window.confirm('Reset all project statuses, XP, and notes for the demo?')) return
    setRoles((prev) =>
      prev.map((role) => ({
        ...role,
        status: 'todo',
        reflection: '',
        reflectionRewarded: false,
        criteriaDone: criteriaFor(role).map(() => false),
      })),
    )
    setXp(0)
    setStreak(1)
    showToast('info', 'Progress reset', 'Statuses, XP, and notes have been cleared.')
  }

  const handleCelebrate = () => {
    fireConfetti(1)
    playFanfare(audioEnabled)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] font-nunito text-[#1E293B]">
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        streak={streak}
        xp={xp}
        completed={completedCount}
        total={roles.length}
        audioEnabled={audioEnabled}
        onToggleAudio={handleToggleAudio}
        onOpenSettings={() => setSettingsOpen(true)}
        hasApiKey={hasApiKey}
        showBriefDot={briefDot}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col p-4 sm:p-6 lg:p-8">
        {activeTab === 'spinner' && (
          <SpinnerView
            roles={roles}
            selectedIndex={selectedIndex}
            spinMode={spinMode}
            onModeChange={setSpinMode}
            onSelect={handleSelect}
            onSpinEnd={handleSpinEnd}
            onViewBrief={() => {
              setActiveTab('brief')
              setBriefDot(false)
            }}
            audioEnabled={audioEnabled}
            keyboardEnabled={!settingsOpen}
            hasApiKey={hasApiKey}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'brief' && (
          <BriefView
            role={selectedRole}
            aiLoading={aiLoading}
            aiError={aiError}
            hasApiKey={hasApiKey}
            autoRefresh={aiSettings.autoRefresh}
            refreshHours={aiSettings.refreshHours}
            webSearch={aiSettings.webSearch}
            onBack={() => setActiveTab('spinner')}
            onSpinAnother={() => setActiveTab('spinner')}
            onStatusChange={handleStatusChange}
            onToggleCriteria={handleToggleCriteria}
            onReflectionChange={handleReflectionChange}
            onSaveReflection={handleSaveReflection}
            onGenerateAI={handleGenerateAI}
            onOpenSettings={() => setSettingsOpen(true)}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressView
            roles={roles}
            xp={xp}
            streak={streak}
            onOpenBrief={handleOpenBrief}
            onReset={handleResetProgress}
          />
        )}
      </main>

      <Footer onCelebrate={handleCelebrate} />

      <SettingsModal
        open={settingsOpen}
        settings={aiSettings}
        onSave={handleSaveSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
