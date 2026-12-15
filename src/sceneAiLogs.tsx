import React from 'react';
import ReactDOM from 'react-dom/client';
import SiteRuntime from './components/SiteRuntime';
import SceneAiLogsPage from './pages/SceneAiLogsPage';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SiteRuntime>
      <SceneAiLogsPage />
    </SiteRuntime>
  </React.StrictMode>
);
