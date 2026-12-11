import React from 'react';
import { renderToString } from 'react-dom/server';
import App from '../App';
import MotionProvider from '../components/MotionProvider';
import ScenePage from '../pages/ScenePage';
import LocalAiGroupPage from '../features/local-ai-group/LocalAiGroupPage';
import FiguresPage from '../pages/FiguresPage';
import MeditationsPage from '../pages/MeditationsPage';
import RoadshowPage from '../pages/RoadshowPage';
import FigureChatPage from '../features/figure-chat/FigureChatPage';
import { normalizeFigureChatId } from '../features/figure-chat/core';
import { getFigureChatConfig } from '../features/figure-chat/shared';

export const SSG_ROUTES = [
  '/',
  '/scene/',
  '/scene/local-ai-group/',
  '/figures/',
  '/figures/liu-dongsheng/',
  '/figures/steve-jobs/',
  '/figures/elon-musk/',
  '/figures/zhang-yiming/',
  '/figures/john-von-neumann/',
  '/figures/alan-turing/',
  '/meditations/',
  '/roadshow/'
] as const;

export function renderPage(pathname: string): string | null {
  let element: React.ReactElement | null = null;

  if (pathname === '/') {
    element = <App />;
  } else if (pathname === '/scene/') {
    element = <ScenePage />;
  } else if (pathname === '/scene/local-ai-group/') {
    element = <LocalAiGroupPage />;
  } else if (pathname === '/figures/') {
    element = <FiguresPage />;
  } else if (pathname === '/meditations/') {
    element = <MeditationsPage />;
  } else if (pathname === '/roadshow/') {
    element = <RoadshowPage />;
  } else {
    const figureMatch = /^\/figures\/([^/]+)\/$/.exec(pathname);
    if (figureMatch) {
      const figureId = normalizeFigureChatId(figureMatch[1]);
      if (figureId === figureMatch[1]) {
        element = <FigureChatPage config={getFigureChatConfig(figureId)} />;
      }
    }
  }

  if (!element) {
    return null;
  }

  if (pathname === '/scene/local-ai-group/') {
    return renderToString(<React.StrictMode>{element}</React.StrictMode>);
  }

  return renderToString(
    <React.StrictMode>
      <MotionProvider>{element}</MotionProvider>
    </React.StrictMode>
  );
}
