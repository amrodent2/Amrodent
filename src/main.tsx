
import { createRoot } from 'react-dom/client';
import {initTrackingScriptsIfConfigured} from './lib/analytics';
import App from './App.tsx';
import './index.css';

initTrackingScriptsIfConfigured();

createRoot(document.getElementById('root')!).render(
  <App />
);
