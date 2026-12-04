/**
 * CrazyGames portal: their SDK (ads between games and the gameplay/loading events the portal asks for).
 * It loads only when the game runs on a CrazyGames domain, or locally with `?crazygames` in the
 * address; everywhere else (GitHub Pages, the apps) nothing is loaded and every call does nothing.
 * Docs: https://docs.crazygames.com/sdk/html5-v3/intro
 */
const SDK_URL = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'

type AdCallbacks = { adStarted?: () => void; adFinished?: () => void; adError?: (e: { code: string; message: string }) => void }
type CrazySdk = {
  init(): Promise<void>
  environment: 'local' | 'crazygames' | 'disabled'
  ad: { requestAd(type: 'midgame' | 'rewarded', callbacks: AdCallbacks): void }
  game: { gameplayStart(): void; gameplayStop(): void; loadingStart(): void; loadingStop(): void; happytime(): void }
}
type CrazyWindow = typeof window & { CrazyGames?: { SDK: CrazySdk } }

/** Whether this page is the CrazyGames build: their domains, or a local test with `?crazygames`. */
export const onCrazyGames =
  typeof location !== 'undefined' && (/(^|\.)crazygames\.[a-z.]+$/i.test(location.hostname) || new URLSearchParams(location.search).has('crazygames'))

let sdk: CrazySdk | null = null
let ready: Promise<CrazySdk | null> | null = null
let playing = false

function loadScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = SDK_URL
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => reject(new Error('CrazyGames SDK did not load'))
    document.head.appendChild(s)
  })
}

/** Loads and starts the SDK once. Resolves to null when the portal isn't there, so the game runs as usual. */
export function initCrazyGames(): Promise<CrazySdk | null> {
  if (!onCrazyGames) return Promise.resolve(null)
  ready ??= (async () => {
    try {
      await loadScript()
      const s = (window as CrazyWindow).CrazyGames?.SDK
      if (!s) return null
      await s.init()
      // Outside their domains (and localhost) every SDK call throws, so stay off.
      if (s.environment !== 'crazygames' && s.environment !== 'local') return null
      sdk = s
      s.game.loadingStop()
      return s
    } catch {
      return null
    }
  })()
  return ready
}

function safely(f: (s: CrazySdk) => void) {
  if (!sdk) return
  try {
    f(sdk)
  } catch {
    /* the portal must never break the game */
  }
}

/** Tells the portal whether a hand is being played right now (it pauses its own things around that). */
export function setGameplay(on: boolean) {
  if (!sdk || on === playing) return
  playing = on
  safely((s) => (on ? s.game.gameplayStart() : s.game.gameplayStop()))
}

/** A short celebration on the portal, for a rare big moment only. */
export function happytime() {
  safely((s) => s.game.happytime())
}

/**
 * Shows an ad between games. `mute` is called while it plays; resolves once it is over, failed
 * or there was none, so the next game can start. Never takes longer than `limitMs` to give up.
 */
export async function midgameAd(mute: (muted: boolean) => void, limitMs = 60_000): Promise<void> {
  const s = await (ready ?? Promise.resolve(null))
  if (!s) return
  const wasPlaying = playing
  setGameplay(false)
  await new Promise<void>((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      clearTimeout(timer)
      mute(false)
      resolve()
    }
    const timer = setTimeout(finish, limitMs)
    try {
      s.ad.requestAd('midgame', { adStarted: () => mute(true), adFinished: finish, adError: finish })
    } catch {
      finish()
    }
  })
  if (wasPlaying) setGameplay(true)
}
