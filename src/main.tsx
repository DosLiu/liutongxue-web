import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import MotionProvider from './components/MotionProvider';
import './index.css';

const rootEl = document.getElementById('root')!;
const tree = (
  <React.StrictMode>
    <MotionProvider>
      <App />
    </MotionProvider>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  ReactDOM.hydrateRoot(rootEl, tree);
} else {
  ReactDOM.createRoot(rootEl).render(tree);
}
