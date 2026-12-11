import React from 'react';
import ReactDOM from 'react-dom/client';
import MotionProvider from './components/MotionProvider';
import SceneAiLogsPage from './pages/SceneAiLogsPage';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <MotionProvider>
      <SceneAiLogsPage />
    </MotionProvider>
  </React.StrictMode>
);
