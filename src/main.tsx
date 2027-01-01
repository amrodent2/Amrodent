import {createRoot, hydrateRoot} from 'react-dom/client';
import {initTrackingScriptsIfConfigured} from './lib/analytics';
import App from './App';
import './index.css';

// Enable the non-blocking font sheet without inline script handlers.
const fonts = document.querySelector<HTMLLinkElement>('link[media="print"][href^="https://fonts.googleapis.com/"]');
if (fonts) {
  if (fonts.sheet) fonts.media = 'all';
  else fonts.addEventListener('load', () => { fonts.media = 'all'; }, {once: true});
}

const root = document.getElementById('root')!;
if (document.documentElement.lang === 'en' || /^\/en(?:\/|$)/.test(location.pathname)) {
  void import('./english-client').then(({mountEnglish})=>mountEnglish(root));
} else {
  initTrackingScriptsIfConfigured();
  // Reuse the published HTML. Development and 404 pages have an empty root.
  if (root.hasChildNodes()) hydrateRoot(root, <App />);
  else createRoot(root).render(<App />);
}
