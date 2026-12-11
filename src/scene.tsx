import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from './components/MotionProvider';
import ScenePage from './pages/ScenePage';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <MotionProvider>
      <ScenePage />
    </MotionProvider>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
