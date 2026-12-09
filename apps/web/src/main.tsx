import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@/lib/i18n';
import '@/styles/globals.css';
import { App } from '@/app/App';
import { installGlobalImageFallback } from '@/lib/imageFallback';

installGlobalImageFallback();

// Promote preloaded Google Fonts stylesheet without blocking initial render (CSP-safe)
const fontPreload = document.getElementById('kinezo-fonts-preload') as HTMLLinkElement | null;
if (fontPreload && fontPreload.rel !== 'stylesheet') {
  fontPreload.rel = 'stylesheet';
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element #root not found');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>
);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    const registerSw = () => {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    };
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(registerSw, { timeout: 4000 });
    } else {
      window.setTimeout(registerSw, 2500);
    }
  });
}

