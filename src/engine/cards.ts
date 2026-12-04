import { tr } from '../ui/i18n'
export type Suit = 'S' | 'H' | 'D' | 'C'
export const SUITS: Suit[] = ['S', 'H', 'D', 'C']

export interface Card {
  id: string
  suit: Suit
  /** 2..14, where 11 = В, 12 = Д, 13 = К, 14 = Т */
  rank: number
}

export type DeckSize = 24 | 36 | 52

export const SUIT_NAME: Record<Suit, string> = { S: tr('пики'), H: tr('черви'), D: tr('бубны'), C: tr('трефы') }
export const isRed = (s: Suit) => s === 'H' || s === 'D'

const FACE: Record<number, string> = { 11: tr('В'), 12: tr('Д'), 13: tr('К'), 14: tr('Т') }
export const rankLabel = (r: number) => FACE[r] ?? String(r)

/** Suits in the genitive, as a card is named aloud: «туз пик», «дама червей». */
export const SUIT_OF: Record<Suit, string> = { S: tr('пик'), H: tr('червей'), D: tr('бубен'), C: tr('треф') }
type Case = 'nom' | 'acc' | 'ins'
// Ranks as words: nominative, accusative, instrumental («кроет даму тузом»).
const RANK_WORDS: Record<number, [string, string, string]> = {
  2: [tr('двойка'), tr('двойку'), tr('двойкой')],
  3: [tr('тройка'), tr('тройку'), tr('тройкой')],
  4: [tr('четвёрка'), tr('четвёрку'), tr('четвёркой')],
  5: [tr('пятёрка'), tr('пятёрку'), tr('пятёркой')],
  6: [tr('шестёрка'), tr('шестёрку'), tr('шестёркой')],
  7: [tr('семёрка'), tr('семёрку'), tr('семёркой')],
  8: [tr('восьмёрка'), tr('восьмёрку'), tr('восьмёркой')],
  9: [tr('девятка'), tr('девятку'), tr('девяткой')],
  10: [tr('десятка'), tr('десятку'), tr('десяткой')],
  11: [tr('валет'), tr('валета'), tr('валетом')],
  12: [tr('дама'), tr('даму'), tr('дамой')],
  13: [tr('король'), tr('короля'), tr('королём')],
  14: [tr('туз'), tr('туза'), tr('тузом')],
}
/** A card's name for screen readers: «дама червей», or «даму червей» / «дамой червей» in other cases. */
export function spokenCard(c: Pick<Card, 'rank' | 'suit'>, grammaticalCase: Case = 'nom'): string {
  const words = RANK_WORDS[c.rank]
  if (!words) return tr('карта')
  return `${words[['nom', 'acc', 'ins'].indexOf(grammaticalCase)]} ${SUIT_OF[c.suit]}`
}

export function makeDeck(size: DeckSize): Card[] {
  const low = size === 24 ? 9 : size === 36 ? 6 : 2
  const deck: Card[] = []
  for (const suit of SUITS) for (let rank = low; rank <= 14; rank++) deck.push({ id: `${suit}${rank}`, suit, rank })
  return deck
}

/** A 32-bit seed nobody can guess: not the clock, which a guest could work out from when the game began. */
export function randomSeed(): number {
  try {
    return crypto.getRandomValues(new Uint32Array(1))[0]
  } catch {
    return Math.floor(Math.random() * 0xffffffff)
  }
}

/** Small seedable PRNG so games and tests can be replayed. */
export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function beats(defense: Card, attack: Card, trump: Suit): boolean {
  if (defense.suit === attack.suit) return defense.rank > attack.rank
  return defense.suit === trump
}

/** Hand order: plain suits first, trumps last, low to high inside a suit. */
export function sortHand(hand: Card[], trump: Suit): Card[] {
  const order = SUITS.filter((s) => s !== trump).concat(trump)
  return hand.slice().sort((a, b) => order.indexOf(a.suit) - order.indexOf(b.suit) || a.rank - b.rank)
}
