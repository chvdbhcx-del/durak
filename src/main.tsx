import { lang } from './ui/i18n'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { domMax, LazyMotion, MotionConfig } from 'framer-motion'
// Fonts ship with the app so the native builds look right offline.
import '@fontsource/onest/cyrillic-400.css'
import '@fontsource/onest/latin-400.css'
import '@fontsource/onest/cyrillic-500.css'
import '@fontsource/onest/latin-500.css'
import '@fontsource/onest/cyrillic-600.css'
import '@fontsource/onest/latin-600.css'
import '@fontsource/onest/cyrillic-700.css'
import '@fontsource/onest/latin-700.css'
import '@fontsource/unbounded/cyrillic-600.css'
import '@fontsource/unbounded/latin-600.css'
import '@fontsource/unbounded/cyrillic-800.css'
import '@fontsource/unbounded/latin-800.css'
import { App } from './ui/App'
import { Crash } from './ui/Crash'
import { isNative } from './ui/native'
import { setupPlatform } from './ui/platform'
import { onCrazyGames } from './ui/crazygames'
import './styles.css'

setupPlatform()

document.documentElement.lang = lang
if (lang === 'en') document.title = 'Durak'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Crash>
      {/* Only the animation features the game uses; `strict` catches any full `motion` component sneaking back in. */}
      <LazyMotion features={domMax} strict>
        <MotionConfig reducedMotion="user">
          <App />
        </MotionConfig>
      </LazyMotion>
    </Crash>
  </StrictMode>,
)

// The page started, so the reload safety net in index.html may fire again next time.
try {
  sessionStorage.removeItem('durak-reloaded')
} catch {
  /* storage blocked */
}

// Offline support for the installable web version; the native apps bundle their files already.
// Not on CrazyGames: the portal serves and caches the files itself.
if (!isNative && !onCrazyGames && 'serviceWorker' in navigator && location.protocol === 'https:') {
  try {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  } catch {
    /* sandboxed frames refuse service workers */
  }
}
