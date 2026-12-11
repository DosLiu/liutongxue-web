import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from '../../components/MotionProvider';
import '../../index.css';
import FigureChatPage from './FigureChatPage';
import { type FigureChatConfig } from './shared';

export const mountFigureChatPage = (config: FigureChatConfig) => {
  const rootEl = document.getElementById('root')!;
  const tree = (
    <React.StrictMode>
      <MotionProvider>
        <FigureChatPage config={config} />
      </MotionProvider>
    </React.StrictMode>
  );

  if (rootEl.hasChildNodes()) {
    ReactDOM.hydrateRoot(rootEl, tree);
  } else {
    ReactDOM.createRoot(rootEl).render(tree);
  }
};
