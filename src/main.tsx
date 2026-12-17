import React, {StrictMode, lazy, Suspense} from 'react';
import {createRoot} from 'react-dom/client';
import { installApiBaseFetch } from './lib/apiBase';
import { installLoudAudio } from './lib/loudAudio';
import { initDesktopTitleBar } from './lib/desktopTitleBar';
import { applySupportProfile, useSupportProfile } from './lib/support/profile';
import { MotionConfig } from 'motion/react';
import { applyMotionPref, useMotionOn } from './lib/motionPref';
import { applyUiDesignPrefs } from './lib/uiTheme';
import App from './App.tsx';
import './index.css';
import './styles/motion.css';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';

installApiBaseFetch();
// every sound louder and on both speakers (phones with one broken speaker)
installLoudAudio();
initDesktopTitleBar();
// "Hỗ trợ học tập" (bigger text, contrast, fewer effects) before the first paint
applySupportProfile();
// "Hiệu ứng chuyển động" switch (Settings → Giao diện)
applyMotionPref();
// Curated light-mode theme, surface style, and font preset (Settings → Giao diện)
applyUiDesignPrefs();

// ?desktopLogin=<session> is the sign-in page the desktop app opens in the normal browser
const DesktopLoginBridge = lazy(() => import('./components/DesktopLoginBridge.tsx'));
const desktopLoginSession = new URLSearchParams(window.location.search).get('desktopLogin');

// motion/react animations ignore CSS, so "Bớt hiệu ứng", the "Hiệu ứng chuyển động" switch are passed (not the OS setting, Task 25) to them here
function MotionPrefs({ children }: { children: React.ReactNode }) {
  const reduceMotion = useSupportProfile().reduceMotion;
  const motionOn = useMotionOn();
  return <MotionConfig reducedMotion={reduceMotion || !motionOn ? 'always' : 'never'}>{children}</MotionConfig>;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {desktopLoginSession ? (
        <Suspense fallback={null}>
          <DesktopLoginBridge session={desktopLoginSession} />
        </Suspense>
      ) : (
        <MotionPrefs>
          <App />
        </MotionPrefs>
      )}
    </ErrorBoundary>
  </StrictMode>,
);
