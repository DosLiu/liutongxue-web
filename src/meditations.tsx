import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from './components/MotionProvider';
import MeditationsPage from './pages/MeditationsPage';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <MotionProvider>
      <MeditationsPage />
    </MotionProvider>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
