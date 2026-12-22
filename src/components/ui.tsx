import { useEffect, type ReactNode } from 'react'
import { cx } from '../lib/utils'
import { useLanguage, useLanguageSetter } from '../i18n/language'

// ─── Language toggle ─────────────────────────────────────────────────────

export function LanguageToggle({ compact }: { compact?: boolean }) {
  const lang = useLanguage()
  const setLanguage = useLanguageSetter()
  return (
    <div
      className={cx('lang-toggle', compact && 'compact')}
      role="group"
      aria-label={lang === 'ne' ? 'भाषा' : 'Language'}
    >
      <button
        type="button"
        className={lang === 'en' ? 'active' : ''}
        aria-pressed={lang === 'en'}
        onClick={() => setLanguage('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={lang === 'ne' ? 'active' : ''}
        aria-pressed={lang === 'ne'}
        onClick={() => setLanguage('ne')}
      >
        नेपाली
      </button>
    </div>
  )
}

// ─── Modal & confirm ───────────────────────────────────────────────────────

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  const lang = useLanguage()
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        className={cx('modal', wide && 'modal-wide')}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-head">
          <h3>{title}</h3>
          <button
            className="icon-btn"
            onClick={onClose}
            aria-label={lang === 'ne' ? 'बन्द गर्नुहोस्' : 'Close'}
          >
            ✕
          </button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const lang = useLanguage()
  const finalConfirm = confirmLabel ?? (lang === 'ne' ? 'पक्का गर्नुहोस्' : 'Confirm')
  const finalCancel = cancelLabel ?? (lang === 'ne' ? 'रद्द' : 'Cancel')
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onCancel}>
            {finalCancel}
          </button>
          <button className={cx('btn', danger ? 'btn-danger' : 'btn-primary')} onClick={onConfirm}>
            {finalConfirm}
          </button>
        </>
      }
    >
      <p className="muted">{message}</p>
    </Modal>
  )
}

// ─── Form controls ────────────────────────────────────────────────────────

export function Field({
  label,
  hint,
  children,
  error,
}: {
  label?: string
  hint?: string
  children: ReactNode
  error?: string
}) {
  return (
    <div className="field">
      {label && <div className="field-label">{label}</div>}
      {children}
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && <p className="field-error">{error}</p>}
    </div>
  )
}

export function Segmented<T extends string>({
  label,
  hint,
  value,
  options,
  onChange,
  columns,
}: {
  label?: string
  hint?: string
  value: T
  options: { value: T; label: string; icon?: string; disabled?: boolean }[]
  onChange: (v: T) => void
  columns?: boolean
}) {
  return (
    <Field label={label} hint={hint}>
      <div className={cx('seg', columns && 'seg-columns')} role="group" aria-label={label}>
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={cx('seg-item', value === o.value && 'active')}
            aria-pressed={value === o.value}
            disabled={o.disabled}
            onClick={() => onChange(o.value)}
          >
            {o.icon && (
              <span className="seg-icon" aria-hidden>
                {o.icon}
              </span>
            )}
            <span>{o.label}</span>
          </button>
        ))}
      </div>
    </Field>
  )
}

export function Toggle({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (v: boolean) => void
  disabled?: boolean
}) {
  return (
    <label className={cx('toggle-row', disabled && 'disabled')}>
      <span className="toggle-text">
        <span className="toggle-label">{label}</span>
        {description && <span className="toggle-desc">{description}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="switch" aria-hidden />
    </label>
  )
}

export function Stepper({
  label,
  hint,
  value,
  display,
  min,
  max,
  onChange,
  extra,
}: {
  label?: string
  hint?: string
  value: number
  display?: string
  min: number
  max: number
  onChange: (v: number) => void
  extra?: ReactNode
}) {
  return (
    <Field label={label} hint={hint}>
      <div className="stepper-row">
        <div className="stepper">
          <button
            type="button"
            className="stepper-btn"
            aria-label={`Decrease ${label ?? 'value'}`}
            disabled={value <= min}
            onClick={() => onChange(Math.max(min, value - 1))}
          >
            −
          </button>
          <span className="stepper-value">{display ?? value}</span>
          <button
            type="button"
            className="stepper-btn"
            aria-label={`Increase ${label ?? 'value'}`}
            disabled={value >= max}
            onClick={() => onChange(Math.min(max, value + 1))}
          >
            +
          </button>
        </div>
        {extra}
      </div>
    </Field>
  )
}

// ─── Layout bits ──────────────────────────────────────────────────────────

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  actions,
}: {
  title: string
  subtitle?: string
  onBack?: () => void
  actions?: ReactNode
}) {
  return (
    <div className="screen-head">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="Back">
          ←
        </button>
      )}
      <div className="screen-head-text">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="screen-head-actions">{actions}</div>}
    </div>
  )
}

export function GameTopBar({
  phase,
  round,
  onExit,
  soundOn,
  onToggleSound,
}: {
  phase: string
  round?: number
  onExit: () => void
  soundOn: boolean
  onToggleSound: () => void
}) {
  const lang = useLanguage()
  return (
    <header className="game-topbar">
      <button
        className="icon-btn"
        onClick={onExit}
        aria-label={lang === 'ne' ? 'खेल छाड्नुहोस्' : 'Leave game'}
      >
        ✕
      </button>
      <div className="game-topbar-info">
        <span className="game-phase">{phase}</span>
        {round !== undefined && (
          <span className="game-round">
            {lang === 'ne' ? `राउन्ड ${round}` : `Round ${round}`}
          </span>
        )}
      </div>
      <LanguageToggle compact />
      <button
        className="icon-btn"
        onClick={onToggleSound}
        aria-label={
          soundOn
            ? lang === 'ne'
              ? 'आवाज बन्द गर्नुहोस्'
              : 'Mute sound'
            : lang === 'ne'
              ? 'आवाज खोल्नुहोस्'
              : 'Unmute sound'
        }
      >
        {soundOn ? '🔊' : '🔇'}
      </button>
    </header>
  )
}

export function Toast({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div className="toast" role="status" aria-live="polite">
      {message}
    </div>
  )
}

export function Confetti({ count = 70 }: { count?: number }) {
  const colors = ['#8b5cf6', '#ec4899', '#22d3ee', '#fbbf24', '#34d399', '#fb7185']
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDelay: `${(i % 12) * 0.18}s`,
            animationDuration: `${2.6 + (i % 5) * 0.4}s`,
            background: colors[i % colors.length],
            transform: `rotate(${i * 47}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export function Badge({
  children,
  tone = 'default',
}: {
  children: ReactNode
  tone?: 'default' | 'good' | 'bad' | 'warn' | 'imposter' | 'crew'
}) {
  return <span className={cx('badge', `badge-${tone}`)}>{children}</span>
}
