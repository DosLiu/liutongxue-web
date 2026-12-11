import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from './components/MotionProvider';
import RoadshowPage from './pages/RoadshowPage';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <MotionProvider>
      <RoadshowPage />
    </MotionProvider>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
