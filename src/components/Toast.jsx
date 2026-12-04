import { getIcon } from '../lib/icons.js'

const STYLES = {
  success: {
    icon: 'check-circle',
    wrap: 'border-emerald-200 bg-white text-emerald-800',
    iconWrap: 'bg-emerald-100 text-emerald-600',
  },
  error: {
    icon: 'alert',
    wrap: 'border-red-200 bg-white text-brandRedDark',
    iconWrap: 'bg-red-100 text-brandRed',
  },
  info: {
    icon: 'info',
    wrap: 'border-blue-200 bg-white text-brandBlueDark',
    iconWrap: 'bg-blue-100 text-brandBlue',
  },
}

export default function Toast({ toast, onClose }) {
  if (!toast) return null
  const style = STYLES[toast.type] || STYLES.info
  const ToastIcon = getIcon(style.icon)
  const CloseIcon = getIcon('x')

  return (
    <div className="pointer-events-none fixed inset-x-3 bottom-3 z-[60] flex justify-center sm:inset-x-auto sm:bottom-5 sm:right-5 sm:justify-end">
      <div
        role="status"
        className={`animate-float-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border-2 p-3.5 shadow-xl ${style.wrap}`}
      >
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${style.iconWrap}`}>
          <ToastIcon className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black">{toast.title}</p>
          {toast.message && (
            <p className="mt-0.5 text-xs font-bold leading-relaxed text-duoGraySub">
              {toast.message}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-duoGraySub hover:bg-duoSurface"
          aria-label="Dismiss notification"
        >
          <CloseIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
