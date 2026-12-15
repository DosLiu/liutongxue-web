import React from 'react';
import ReactDOM from 'react-dom/client';
import SiteRuntime from '../../components/SiteRuntime';
import '../../index.css';
import FigureChatPage from './FigureChatPage';
import { type FigureChatConfig } from './shared';

export const mountFigureChatPage = (config: FigureChatConfig) => {
  const rootEl = document.getElementById('root')!;
  const tree = (
    <React.StrictMode>
      <SiteRuntime>
        <FigureChatPage config={config} />
      </SiteRuntime>
    </React.StrictMode>
  );

  if (rootEl.hasChildNodes()) {
    ReactDOM.hydrateRoot(rootEl, tree);
  } else {
    ReactDOM.createRoot(rootEl).render(tree);
  }
};
