import {createElement} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import App from './App';
import {english} from './data/english';

export function mountEnglish(root:HTMLElement) {
  const initialPath=location.pathname.replace(/^\/en(?=\/|$)/,'').replace(/\/+$/,'') || '/';
  // Keep the server-rendered page in place while interactive controls load.
  document.documentElement.lang='en';
  document.documentElement.dir='ltr';
  const app=createElement(App,{initialPath,englishPages:english});
  if (root.hasChildNodes()) hydrateRoot(root,app);
  else createRoot(root).render(app);
}
