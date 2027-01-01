import React from 'react';
import App from '../src/App';
import {english} from '../src/data/english';
import type {SitePage} from '../src/data/types';

// The English client hydrates this same component tree, without an extra wrapper.
export function EnglishPage({page}: {page:SitePage}) {
  return <App initialPath={page.slug} englishPages={english}/>;
}
