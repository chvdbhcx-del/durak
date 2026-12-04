import { enPlural, lang, tr } from './i18n'
import { m } from 'framer-motion'
import type { CSSProperties, KeyboardEvent, ReactNode } from 'react'
import { type Card, type DeckSize, isRed, rankLabel, type Suit } from '../engine/cards'
import type { Mode } from '../engine/game'
import { ClassicFace } from './CardView'
import { AVATARS, type CardBack, type CardFace, type Difficulty, type Speed, type TableStyle, type Theme } from './settings'
import { sheetItem } from './Sheet'
import { SuitIcon } from './SuitIcon'

export const BOT_NAMES = [tr('Лиса'), tr('Мишка'), tr('Сова'), tr('Ёж'), tr('Волк')]
/** Bots with a feminine name, so a sentence about them agrees: «Лиса заметила». */
const FEM_BOTS = new Set([tr('Лиса'), tr('Сова')])
/** Past-tense verb agreeing with a player's name: past('Лиса', 'заметил', 'заметила'). People online get the masculine form. */
export const past = (name: string, masc: string, fem: string) => (FEM_BOTS.has(name) ? fem : masc)

export function plural(n: number, one: string, few: string, many: string) {
  if (lang === 'en') return enPlural(n, one, many)
  const m10 = n % 10
  const m100 = n % 100
  if (m10 === 1 && m100 !== 11) return one
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few
  return many
}

/** A selectable tile; the highlight ring slides between tiles of the same group. */
export function Tile({ group, on, disabled, onClick, children, label, className = '' }: { group: string; on: boolean; disabled?: boolean; onClick: () => void; children: ReactNode; label: string; className?: string }) {
  return (
    <m.button
      type="button"
      className={`tile ${on ? 'on' : ''} ${className}`}
      aria-pressed={on}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      whileHover={disabled ? undefined : { y: -2 }}
    >
      {on && <m.span layoutId={`ring-${group}`} className="tile-ring" transition={{ type: 'spring', stiffness: 480, damping: 36 }} />}
      {children}
    </m.button>
  )
}

export function Group({ title, value, children }: { title: string; value?: string; children: ReactNode }) {
  return (
    <m.section className="group" variants={sheetItem}>
      <header className="group-head">
        <span className="group-title">{title}</span>
        {value && (
          <m.span key={value} className="group-value" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}>
            {value}
          </m.span>
        )}
      </header>
      {children}
    </m.section>
  )
}

function MiniCard({ rank, suit, red, tilt = 0, x = 0 }: { rank: string; suit: 'S' | 'H' | 'D' | 'C'; red?: boolean; tilt?: number; x?: number }) {
  return (
    <span className={`mini-face ${red ? 'red' : ''}`} style={{ rotate: `${tilt}deg`, translate: `${x}px 0` }}>
      <b>{rank}</b>
      <SuitIcon suit={suit} />
    </span>
  )
}

export function ModePicker({ value, onChange }: { value: Mode; onChange: (m: Mode) => void }) {
  const modes: { value: Mode; title: string }[] = [
    { value: 'podkidnoy', title: tr('Подкидной') },
    { value: 'perevodnoy', title: tr('Переводной') },
  ]
  return (
    <Group title={tr("Режим")}>
      <div className="tiles two">
        {modes.map((m) => (
          <Tile key={m.value} group="mode" on={value === m.value} onClick={() => onChange(m.value)} label={m.title}>
            <span className="mode-art" aria-hidden="true">
              {m.value === 'podkidnoy' ? (
                <>
                  <MiniCard rank="7" suit="H" red tilt={-8} x={-10} />
                  <MiniCard rank="7" suit="S" tilt={8} x={10} />
                  <span className="art-badge">+</span>
                </>
              ) : (
                <>
                  <MiniCard rank="9" suit="D" red tilt={-6} x={-14} />
                  <span className="art-arrow">→</span>
                  <MiniCard rank="9" suit="C" tilt={6} x={14} />
                </>
              )}
            </span>
            <span className="tile-title">{m.title}</span>
          </Tile>
        ))}
      </div>
    </Group>
  )
}

export function OpponentsPicker({ value, max, onChange, title = tr('Соперники'), names = BOT_NAMES }: { value: number; max: number; onChange: (n: number) => void; title?: string; names?: string[] }) {
  return (
    <Group title={title} value={`${value} ${plural(value, tr('соперник'), tr('соперника'), tr('соперников'))}`}>
      <div className="avatars" role="radiogroup" aria-label={tr("Число соперников")}>
        {names.slice(0, 5).map((name, i) => {
          const n = i + 1
          const on = n <= value
          const disabled = n > max
          return (
            <m.button
              key={name + i}
              type="button"
              role="radio"
              aria-checked={n === value}
              aria-label={`${n} ${plural(n, tr('соперник'), tr('соперника'), tr('соперников'))}`}
              className={`avatar-pick ${on ? 'on' : ''}`}
              disabled={disabled}
              onClick={() => onChange(n)}
              whileTap={disabled ? undefined : { scale: 0.9 }}
              animate={{ scale: on ? 1 : 0.88, opacity: disabled ? 0.3 : on ? 1 : 0.75 }}
              transition={{ type: 'spring', stiffness: 500, damping: 26, delay: on ? i * 0.03 : 0 }}
            >
              <span className="avatar-circle">{name[0]}</span>
              <span className="avatar-name">{name}</span>
            </m.button>
          )
        })}
      </div>
    </Group>
  )
}

export function DeckPicker({ value, onChange }: { value: DeckSize; onChange: (d: DeckSize) => void }) {
  const decks: { value: DeckSize; from: string }[] = [
    { value: 24, from: '9' },
    { value: 36, from: '6' },
    { value: 52, from: '2' },
  ]
  return (
    <Group title={tr("Колода")}>
      <div className="tiles three">
        {decks.map((d) => (
          <Tile key={d.value} group="deck" on={value === d.value} onClick={() => onChange(d.value)} label={tr`${d.value} карт`}>
            <span className="deck-art" aria-hidden="true">
              {/* the stack is as thick as the deck is big */}
              {Array.from({ length: d.value === 24 ? 2 : d.value === 36 ? 3 : 5 }, (_, k) => (
                <span key={k} className="deck-art-card" style={{ translate: `${k * 2.5}px ${-k * 2.5}px` }} />
              ))}
            </span>
            <span className="tile-big">{d.value}</span>
            <span className="tile-note">{tr('от ')} {d.from} {tr(' до туза')}</span>
          </Tile>
        ))}
      </div>
    </Group>
  )
}

export function SpeedPicker({ value, onChange }: { value: Speed; onChange: (s: Speed) => void }) {
  const speeds: { value: Speed; title: string; bars: number }[] = [
    { value: 'calm', title: tr('Спокойно'), bars: 1 },
    { value: 'normal', title: tr('Обычно'), bars: 2 },
    { value: 'fast', title: tr('Быстро'), bars: 3 },
  ]
  return (
    <Group title={tr("Скорость ботов")}>
      <div className="tiles three">
        {speeds.map((s) => (
          <Tile key={s.value} group="speed" on={value === s.value} onClick={() => onChange(s.value)} label={s.title}>
            <span className="speed-art" aria-hidden="true">
              {[1, 2, 3].map((b) => (
                <span key={b} className={b <= s.bars ? 'lit' : ''} />
              ))}
            </span>
            <span className="tile-title">{s.title}</span>
          </Tile>
        ))}
      </div>
    </Group>
  )
}

export function ThemePicker({ value, onChange }: { value: Theme; onChange: (t: Theme) => void }) {
  const themes: { value: Theme; title: string }[] = [
    { value: 'system', title: tr('Авто') },
    { value: 'dark', title: tr('Тёмная') },
    { value: 'light', title: tr('Светлая') },
  ]
  return (
    <Group title={tr("Тема")}>
      <div className="tiles three">
        {themes.map((t) => (
          <Tile key={t.value} group="theme" on={value === t.value} onClick={() => onChange(t.value)} label={t.title}>
            <span className={`theme-art ${t.value}`} aria-hidden="true">
              <span className="theme-felt" />
              <span className="theme-card" />
            </span>
            <span className="tile-title">{t.title}</span>
          </Tile>
        ))}
      </div>
    </Group>
  )
}

export function CheatPicker({ value, onChange }: { value: boolean; onChange: (on: boolean) => void }) {
  const options: { value: boolean; title: string; note: string }[] = [
    { value: false, title: tr('По правилам'), note: '' },
    { value: true, title: tr('Шулер'), note: tr('Можно мухлевать, но могут поймать') },
  ]
  return (
    <Group title={tr("Шулер")}>
      <div className="tiles two">
        {options.map((o) => (
          <Tile key={String(o.value)} group="cheat" on={value === o.value} onClick={() => onChange(o.value)} label={o.title}>
            <span className={`cheat-art ${o.value ? 'on' : 'off'}`} aria-hidden="true">
              <MiniCard rank="6" suit="H" red tilt={-8} x={-10} />
              <MiniCard rank={o.value ? '6' : tr('Т')} suit={o.value ? 'C' : 'H'} red={!o.value} tilt={8} x={10} />
              <span className="art-badge">{o.value ? '!' : '✓'}</span>
            </span>
            <span className="tile-title">{o.title}</span>
            {o.note && <span className="tile-note">{o.note}</span>}
          </Tile>
        ))}
      </div>
    </Group>
  )
}

/** One on/off line: label on the left, a switch on the right. */
export function Switch({ label, note, value, onChange, icon }: { label: string; note?: string; value: boolean; onChange: (on: boolean) => void; icon?: ReactNode }) {
  return (
    <m.button type="button" role="switch" aria-checked={value} className={`switch-row ${value ? 'on' : ''}`} variants={sheetItem} whileTap={{ scale: 0.98 }} onClick={() => onChange(!value)}>
      {icon && (
        <span className="switch-icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span className="switch-label">
        {label}
        {note && <small>{note}</small>}
      </span>
      <span className="switch" aria-hidden="true">
        <m.span className="switch-knob" layout transition={{ type: 'spring', stiffness: 600, damping: 34 }} />
      </span>
    </m.button>
  )
}

/** A compact on/off button: an icon over a short label, lit when on. */
export function IconToggle({ label, value, onChange, icon }: { label: string; value: boolean; onChange: (on: boolean) => void; icon: ReactNode }) {
  return (
    <m.button type="button" role="switch" aria-checked={value} aria-label={label} className={`icon-toggle ${value ? 'on' : ''}`} whileTap={{ scale: 0.95 }} onClick={() => onChange(!value)}>
      <span className="icon-toggle-icon" aria-hidden="true">
        {icon}
        {!value && <span className="icon-toggle-off" />}
      </span>
      <span>{label}</span>
    </m.button>
  )
}
export const BIG_ICON = (
  <svg viewBox="0 0 24 24" width="22" height="22">
    <path fill="currentColor" d="M9.2 4h2.1l5.4 15h-2.4l-1.4-4H6.6l-1.4 4H2.8L9.2 4zm-1.9 9h5.2l-2.6-7.4L7.3 13zm11.2-9H20v3h3v1.6h-3v3h-1.5v-3h-3V7h3V4z" />
  </svg>
)

export const SOUND_ICON = (
  <svg viewBox="0 0 24 24" width="22" height="22">
    <path fill="currentColor" d="M4 9.5v5h3.5l4.5 4v-13l-4.5 4H4z" />
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" />
  </svg>
)
export const HAPTICS_ICON = (
  <svg viewBox="0 0 24 24" width="22" height="22">
    <rect x="8" y="4" width="8" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" d="M4.5 9v6M19.5 9v6" />
  </svg>
)

export function DifficultyPicker({ value, onChange }: { value: Difficulty; onChange: (d: Difficulty) => void }) {
  const levels: { value: Difficulty; title: string; note: string; bars: number }[] = [
    { value: 'easy', title: tr('Лёгкий'), note: tr('Ошибается'), bars: 1 },
    { value: 'normal', title: tr('Обычный'), note: tr('Разумный'), bars: 2 },
    { value: 'hard', title: tr('Сильный'), note: tr('Считает карты'), bars: 3 },
  ]
  return (
    <Group title={tr("Сила")}>
      <div className="tiles three">
        {levels.map((l) => (
          <Tile key={l.value} group="difficulty" on={value === l.value} onClick={() => onChange(l.value)} label={l.title}>
            <span className="speed-art" aria-hidden="true">
              {[1, 2, 3].map((b) => (
                <span key={b} className={b <= l.bars ? 'lit' : ''} />
              ))}
            </span>
            <span className="tile-title">{l.title}</span>
            <span className="tile-note">{l.note}</span>
          </Tile>
        ))}
      </div>
    </Group>
  )
}

// The real back colours, as styles.css sets them for each data-back.
export const CARD_BACKS: { value: CardBack; title: string; a: string; b: string }[] = [
  { value: 'teal', title: tr('Изумруд'), a: '#173a34', b: '#1f4d45' },
  { value: 'ember', title: tr('Уголь'), a: '#3b1f17', b: '#57301f' },
  { value: 'ink', title: tr('Тушь'), a: '#1c2540', b: '#2a3860' },
  { value: 'rose', title: tr('Роза'), a: '#3d1c2e', b: '#5a2a44' },
]

export const TABLES: { value: TableStyle; title: string; color: string; glow: string }[] = [
  { value: 'forest', title: tr('Сукно'), color: '#183029', glow: '#2f7a5f' },
  { value: 'night', title: tr('Ночь'), color: '#1a2233', glow: '#3a5190' },
  { value: 'wine', title: tr('Бордо'), color: '#33191f', glow: '#8a3447' },
  { value: 'slate', title: tr('Сланец'), color: '#262b2e', glow: '#5d6a72' },
]

export function LookPicker({ back, table, face, onBack, onTable, onFace }: { back: CardBack; table: TableStyle; face: CardFace; onBack: (b: CardBack) => void; onTable: (t: TableStyle) => void; onFace: (f: CardFace) => void }) {
  const sample = (suit: Suit, rank: number): Card => ({ id: `look-${suit}${rank}`, suit, rank })
  return (
    <>
      <Group title={tr("Карты")} value={face === 'classic' ? tr('Классические') : tr('Современные')}>
        <div className="tiles two">
          {(['classic', 'modern'] as const).map((f) => (
            <Tile key={f} group="face" on={face === f} onClick={() => onFace(f)} label={f === 'classic' ? tr('Классические') : tr('Современные')}>
              <span className={`face-sample ${f}`} aria-hidden="true">
                {[sample('H', 7), sample('S', 12)].map((c) =>
                  f === 'classic' ? (
                    <span key={c.id} className="card full sample">
                      <ClassicFace card={c} trump="D" />
                    </span>
                  ) : (
                    <span key={c.id} className="card full sample">
                      <span className={`side front ${isRed(c.suit) ? 'red' : ''}`}>
                        <span className="corner tl">
                          <b>{rankLabel(c.rank)}</b>
                          <SuitIcon suit={c.suit} />
                        </span>
                        <span className="pip">
                          <SuitIcon suit={c.suit} size="100%" />
                        </span>
                      </span>
                    </span>
                  ),
                )}
              </span>
            </Tile>
          ))}
        </div>
      </Group>
      <Group title={tr("Рубашка карт")} value={CARD_BACKS.find((b) => b.value === back)?.title}>
        <div className="tiles four">
          {CARD_BACKS.map((b) => (
            <Tile key={b.value} group="back" on={back === b.value} onClick={() => onBack(b.value)} label={b.title}>
              {/* the real back, drawn with the same rules as at the table; teal follows the theme like the table does */}
              <span className="card full sample back-sample" style={b.value === 'teal' ? undefined : ({ '--back-a': b.a, '--back-b': b.b } as CSSProperties)} aria-hidden="true">
                <span className="side back">
                  <span className="back-art" />
                </span>
              </span>
            </Tile>
          ))}
        </div>
      </Group>
      <Group title={tr("Стол")} value={TABLES.find((t) => t.value === table)?.title}>
        <div className="tiles four">
          {TABLES.map((t) => (
            <Tile key={t.value} group="table" on={table === t.value} onClick={() => onTable(t.value)} label={t.title}>
              <span className="swatch table" style={{ background: `radial-gradient(ellipse at 50% 35%, ${t.glow}, ${t.color} 85%)`, borderColor: t.glow }} aria-hidden="true">
                <i />
              </span>
            </Tile>
          ))}
        </div>
      </Group>
    </>
  )
}

export function AvatarPicker({ value, onChange }: { value: number; onChange: (i: number) => void }) {
  return (
    <div className="avatar-grid">
      {AVATARS.map((a, i) => (
        <m.button key={a} type="button" className={`avatar-opt ${i === value ? 'on' : ''}`} aria-label={tr`Аватар ${a}`} aria-pressed={i === value} whileTap={{ scale: 0.9 }} onClick={() => onChange(i)}>
          {i === value && <m.span layoutId="avatar-ring" className="tile-ring" transition={{ type: 'spring', stiffness: 480, damping: 36 }} />}
          <span>{a}</span>
        </m.button>
      ))}
    </div>
  )
}

export function SeriesPicker({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <Group title={tr("Партий")}>
      <Segmented
        group="series"
        label={tr("Сколько партий")}
        value={value}
        onChange={onChange}
        options={[
          { value: 1, label: tr('Одна') },
          { value: 3, label: tr('Турнир из 3') },
          { value: 5, label: tr('Турнир из 5') },
        ]}
      />
    </Group>
  )
}

/** A compact one-line choice: a pill slides between the options. */
export function Segmented<T extends string | number>({ group, value, options, onChange, label }: { group: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    e.preventDefault()
    const i = options.findIndex((o) => o.value === value)
    const next = (i + step + options.length) % options.length
    onChange(options[next].value)
    const buttons = e.currentTarget.querySelectorAll<HTMLButtonElement>('button')
    buttons[next]?.focus()
  }
  return (
    <div className="tabs segmented" role="radiogroup" aria-label={label} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={value === o.value} tabIndex={value === o.value ? 0 : -1} className={`tab ${value === o.value ? 'on' : ''}`} onClick={() => onChange(o.value)}>
          {value === o.value && <m.span layoutId={`seg-${group}`} className="tab-pill" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
          <span>{o.label}</span>
        </button>
      ))}
    </div>
  )
}

/** A titled block of related choices on a setup screen. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <m.section className="setup-section" variants={sheetItem}>
      <h3 className="setup-title">{title}</h3>
      {children}
    </m.section>
  )
}
