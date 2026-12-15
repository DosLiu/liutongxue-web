import React from 'react';
import ReactDOM from 'react-dom/client';
import LocalAiGroupPage from './features/local-ai-group/LocalAiGroupPage';
import SiteRuntime from './components/SiteRuntime';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <SiteRuntime>
      <LocalAiGroupPage />
    </SiteRuntime>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
