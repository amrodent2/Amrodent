import {createRoot, hydrateRoot} from 'react-dom/client';
import {initTrackingScriptsIfConfigured} from './lib/analytics';
import App from './App';
import './index.css';

// Resolve optional brand fonts only after the static first frame.
const fonts = document.querySelector<HTMLStyleElement>('style[data-site-fonts]');
if (fonts) requestAnimationFrame(() => requestAnimationFrame(() => { fonts.media = 'all'; }));

const root = document.getElementById('root')!;
if (document.documentElement.lang === 'en' || /^\/en(?:\/|$)/.test(location.pathname)) {
  void import('./english-client').then(({mountEnglish})=>mountEnglish(root));
} else {
  initTrackingScriptsIfConfigured();
  // Reuse the published HTML. Development and 404 pages have an empty root.
  if (root.hasChildNodes()) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}
