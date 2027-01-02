import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register service worker for web/PWA offline caching; skip inside the offline native Android WebView
// where all game assets are already bundled inside the APK (avoids duplicate cache & stale asset overrides).
const isNativeAndroidWebView =
  typeof window !== 'undefined' &&
  (Boolean((window as unknown as { JharkhandAndroid?: unknown }).JharkhandAndroid) ||
    window.location.hostname === 'appassets.androidplatform.net');

if (import.meta.env.PROD && !isNativeAndroidWebView) {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(<App />);
