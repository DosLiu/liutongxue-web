import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from './components/MotionProvider';
import SceneLogDetailPage from './pages/SceneLogDetailPage';
import { resolveSceneLogDetailRoute } from './data/scene';
import { loadSceneLogDetail } from './data/scene/runtime';
import './index.css';

async function mount() {
  const route = resolveSceneLogDetailRoute(window.location.pathname, import.meta.env.BASE_URL);

  if (!route) {
    throw new Error(`Unknown scene log detail route: ${window.location.pathname}`);
  }

  const log = await loadSceneLogDetail(route.sceneKey, route.publishedAt);

  if (!log) {
    throw new Error(`Scene log detail is missing: ${route.sceneKey} ${route.publishedAt}`);
  }

  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <MotionProvider>
        <SceneLogDetailPage
        logDate={log.publishedAt}
        logTitle={log.detailTitle ?? log.title}
        paragraphs={log.detailContent}
        imageSrc={log.detailImageSrc}
        imageAlt={log.detailImageAlt}
        imageCaption={log.detailImageCaption}
        sourceHref={log.sourceHref}
        sourceLabel={log.sourceLabel}
        />
      </MotionProvider>
    </React.StrictMode>
  );
}

void mount();
