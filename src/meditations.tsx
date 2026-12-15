import React from 'react';
import ReactDOM from 'react-dom/client';
import SiteRuntime from './components/SiteRuntime';
import MeditationsPage from './pages/MeditationsPage';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <SiteRuntime>
      <MeditationsPage />
    </SiteRuntime>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
