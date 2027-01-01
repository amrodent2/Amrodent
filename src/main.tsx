import {createRoot} from 'react-dom/client';
import {initTrackingScriptsIfConfigured} from './lib/analytics';
import App from './App';
import './index.css';

const root = document.getElementById('root')!;
if (document.documentElement.lang === 'en' || /^\/en(?:\/|$)/.test(location.pathname)) {
  void import('./english-client').then(({mountEnglish})=>mountEnglish(root));
} else {
  initTrackingScriptsIfConfigured();
  createRoot(root).render(<App />);
}
