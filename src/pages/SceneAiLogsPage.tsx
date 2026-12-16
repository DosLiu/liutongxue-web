import { useEffect, useState } from 'react';
import SiteHeader from '../components/SiteHeader';
import SiteFooter from '../components/SiteFooter';
import { AI_WORK_LOGS_COPY } from '../constants/projectCopy';
import { loadAllSceneLogEntries, type SceneLogListItem } from '../data/scene/runtime';
import type { SceneLogKey } from '../data/scene/types';
import { withBaseUrl } from '../site';
import './SceneLogPages.css';

const LOGS_PER_PAGE = 4;

const TEAM_BUTTONS = [
  { key: 'digitalResident', label: 'AI居民' },
  { key: 'blogOps', label: 'AI博客' },
  { key: 'siteOps', label: 'AI建站' }
] as const satisfies ReadonlyArray<{ key: SceneLogKey; label: string }>;

type TeamFilter = SceneLogKey | 'all';

export default function SceneAiLogsPage() {
  const [entries, setEntries] = useState<SceneLogListItem[] | null>(null);
  const [activeTeam, setActiveTeam] = useState<TeamFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let aborted = false;

    void loadAllSceneLogEntries().then((items) => {
      if (!aborted) {
        setEntries(items);
      }
    });

    return () => {
      aborted = true;
    };
  }, []);

  const visibleEntries = (entries ?? []).filter(
    (entry) => activeTeam === 'all' || entry.collectionKey === activeTeam
  );
  const totalPages = Math.max(1, Math.ceil(visibleEntries.length / LOGS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const currentLogs = visibleEntries.slice((safePage - 1) * LOGS_PER_PAGE, safePage * LOGS_PER_PAGE);

  const toggleTeam = (key: SceneLogKey) => {
    setActiveTeam((current) => (current === key ? 'all' : key));
    setCurrentPage(1);
  };

  return (
    <>
      <SiteHeader activeKey="scene" />

      <main className="scene-log-page">
        <div className="scene-log-shell">
          <section className="scene-log-hero" aria-labelledby="scene-ai-logs-title">
            <p className="scene-log-timeline__date scene-ai-logs__archive-meta">
              {AI_WORK_LOGS_COPY.status} · {AI_WORK_LOGS_COPY.period}
            </p>
            <h1 id="scene-ai-logs-title" className="scene-log-title">
              AI 工作日志
            </h1>
            <p className="section-subtitle">{AI_WORK_LOGS_COPY.description}</p>
          </section>

          <section className="scene-log-timeline__card scene-ai-logs__retrospective" aria-labelledby="scene-ai-logs-retrospective-title">
            <h2 id="scene-ai-logs-retrospective-title" className="scene-log-timeline__title">现在回看</h2>
            <p className="scene-log-timeline__text">{AI_WORK_LOGS_COPY.retrospective}</p>
          </section>

          <section className="scene-log-timeline" aria-labelledby="scene-ai-logs-list-title">
            <div className="scene-log-timeline__header">
              <h2 id="scene-ai-logs-list-title" className="scene-log-panel__title">
                {entries === null ? '日志列表' : `${visibleEntries.length} 篇日志`}
              </h2>

              <div className="scene-ai-logs__teams" role="group" aria-label="按团队查看日志">
                {TEAM_BUTTONS.map((team) => (
                  <button
                    key={team.key}
                    type="button"
                    className={`scene-log-pagination__button scene-ai-logs__team-button${activeTeam === team.key ? ' is-active' : ''}`}
                    aria-pressed={activeTeam === team.key}
                    onClick={() => toggleTeam(team.key)}
                  >
                    {team.label}
                  </button>
                ))}
              </div>
            </div>

            {entries === null ? (
              <p className="scene-log-loading">日志加载中…</p>
            ) : (
              <ol className="scene-log-timeline__list">
                {currentLogs.map((entry) => (
                  <li key={entry.id}>
                    <a href={withBaseUrl(entry.detailHref)} className="scene-log-timeline__card scene-log-timeline__card--link">
                      <p className="scene-log-timeline__date">{entry.publishedAt}</p>
                      <h3 className="scene-log-timeline__title">{entry.title}</h3>
                      <p className="scene-log-timeline__text">{entry.preview}</p>
                    </a>
                  </li>
                ))}
              </ol>
            )}

            <div className="scene-log-pagination" aria-label="日志翻页">
              <button
                type="button"
                className="scene-log-pagination__button"
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                disabled={safePage === 1}
              >
                上一页
              </button>

              <span className="scene-log-pagination__status">
                {safePage}/{totalPages}
              </span>

              <button
                type="button"
                className="scene-log-pagination__button"
                onClick={() => setCurrentPage((page) => Math.min(totalPages, page + 1))}
                disabled={safePage === totalPages}
              >
                下一页
              </button>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
