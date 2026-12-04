import { tr } from './i18n'
import { AnimatePresence, m } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { Friends } from '../net/useFriends'
import { Sheet, sheetItem } from './Sheet'

interface Props {
  friends: Friends
  onInvite: (fid: string) => void
  /** from the empty list straight to the online screen, where friends are made */
  onPlayOnline: () => void
  onClose: () => void
}

/** What a friend's row says about them; before the first answer it says so instead of claiming they are away. */
export function presenceText(friends: Friends, id: string): string {
  if (friends.here[id]) return tr('в приложении')
  if (!friends.up) return tr('нет связи с сервером')
  return friends.here[id] === undefined ? tr('проверяем…') : tr('не в сети')
}

export function FriendsPanel({ friends, onInvite, onPlayOnline, onClose }: Props) {
  const [removing, setRemoving] = useState<string | null>(null)
  const { refresh } = friends
  useEffect(() => {
    refresh()
    const t = setInterval(refresh, 12000)
    return () => clearInterval(t)
  }, [refresh])

  return (
    <Sheet title={tr("Друзья")} onClose={onClose}>
      {friends.list.length === 0 ? (
        <m.div className="friends-empty" variants={sheetItem}>
          <span className="friends-empty-art" aria-hidden="true">
            🤝
          </span>
          <p>{tr('Добавляйте игроков «+» за столом')}</p>
          <m.button type="button" className="primary" whileTap={{ scale: 0.96 }} onClick={onPlayOnline}>
            {tr('Сыграть онлайн')}
          </m.button>
        </m.div>
      ) : (
        <m.ul className="friends" variants={sheetItem}>
          <AnimatePresence initial={false}>
            {friends.list.map((f) => (
              <m.li key={f.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, x: -30 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
                <span className="friend-avatar">
                  {f.name[0]?.toUpperCase()}
                  <i className={`friend-dot ${friends.here[f.id] ? 'on' : ''}`} aria-hidden="true" />
                </span>
                <span className="friend-name">
                  {f.name}
                  <small>{presenceText(friends, f.id)}</small>
                </span>
                {removing === f.id ? (
                  <span className="friend-actions">
                    <button type="button" className="link" onClick={() => setRemoving(null)}>
                      {tr('Отмена')}
                    </button>
                    <button
                      type="button"
                      className="link danger-link"
                      onClick={() => {
                        friends.remove(f.id)
                        setRemoving(null)
                      }}
                    >
                      {tr('Удалить')}
                    </button>
                  </span>
                ) : (
                  <span className="friend-actions">
                    <m.button type="button" className="primary small" whileTap={{ scale: 0.94 }} onClick={() => onInvite(f.id)}>
                      {tr('Позвать')}
                    </m.button>
                    <button type="button" className="toast-close" aria-label={tr`Убрать ${f.name} из друзей`} onClick={() => setRemoving(f.id)}>
                      ×
                    </button>
                  </span>
                )}
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      )}
    </Sheet>
  )
}
