import { tr } from './i18n'
import { AnimatePresence, m } from 'framer-motion'
import { useState } from 'react'
import { applyNow, RELEASES_URL, UpdateState } from './updates'

/** Floating pill that tells the player a new version is ready. */
export function UpdateToast({ state }: { state: UpdateState }) {
  const [hidden, setHidden] = useState<string | null>(null)
  const visible = (state.kind === 'ready' || state.kind === 'applying' || state.kind === 'needs-app') && hidden !== state.version
  return (
    <AnimatePresence>
      {visible && (
        <m.div
          className="toast"
          role="status"
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        >
          <span className="toast-dot" aria-hidden="true" />
          <span className="toast-text">
            {state.kind === 'applying' ? tr`Обновляем до ${state.version}…` : state.kind === 'ready' ? tr`Версия ${state.version} скачана, включится после партии` : tr`Вышло приложение ${state.version}`}
          </span>
          {state.kind === 'applying' ? null : state.kind === 'ready' ? (
            <m.button type="button" className="primary small" whileTap={{ scale: 0.94 }} onClick={() => applyNow(state.bundle)}>
              {tr('Сейчас')}
            </m.button>
          ) : (
            <a className="primary small" href={RELEASES_URL} target="_blank" rel="noreferrer">
              {tr('Скачать')}
            </a>
          )}
          <button type="button" className="toast-close" aria-label={tr("Позже")} onClick={() => setHidden(state.version)}>
            ×
          </button>
        </m.div>
      )}
    </AnimatePresence>
  )
}
