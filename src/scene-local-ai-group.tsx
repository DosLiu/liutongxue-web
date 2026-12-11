import React from 'react';
import ReactDOM from 'react-dom/client';
import LocalAiGroupPage from './features/local-ai-group/LocalAiGroupPage';
import { SITE_MOTION_POLICY } from './motion';
import './index.css';

if (typeof document !== 'undefined') {
  document.documentElement.dataset.motion = SITE_MOTION_POLICY;
}

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <LocalAiGroupPage />
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
